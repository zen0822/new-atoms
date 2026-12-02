import { TRPCError } from '@trpc/server'
import type { PrismaClient, Prisma } from '@prisma/client'
import type { LlmClient } from '../llm/client.js'
import {
  formatQuotedUserContent,
  runHarnessTurn,
  type ChatMessage,
  type MessageQuote,
  type ProjectFileSnapshot,
} from '../harness/index.js'

export type { MessageQuote }

export type ProjectBundle = {
  id: string
  createdAt: Date
  messages: Array<{
    id: string
    role: 'user' | 'assistant'
    content: string
    quote: unknown
  }>
  files: Array<{
    path: string
    content: string
  }>
}

function toBundle(project: {
  id: string
  createdAt: Date
  messages: Array<{
    id: string
    role: 'user' | 'assistant'
    content: string
    quote: unknown
  }>
  files: Array<{ path: string; content: string }>
}): ProjectBundle {
  return {
    id: project.id,
    createdAt: project.createdAt,
    messages: project.messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      quote: message.quote,
    })),
    files: project.files.map((file) => ({
      path: file.path,
      content: file.content,
    })),
  }
}

/** Read path only — never calls harness / LLM (no replay). */
export async function getProject(prisma: PrismaClient, id: string): Promise<ProjectBundle> {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      files: { orderBy: { path: 'asc' } },
    },
  })

  if (!project) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'NOT_FOUND' })
  }

  return toBundle(project)
}

export type ProjectListItem = {
  id: string
  createdAt: Date
  title: string
}

/** Demo: list all projects (no auth). Title = first user message, truncated. */
export async function listProjects(prisma: PrismaClient): Promise<ProjectListItem[]> {
  const rows = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      messages: {
        where: { role: 'user' },
        orderBy: { createdAt: 'asc' },
        take: 1,
      },
    },
  })

  return rows.map((row) => {
    const raw = row.messages[0]?.content?.trim() || row.id
    const title = raw.length > 48 ? `${raw.slice(0, 48)}…` : raw
    return {
      id: row.id,
      createdAt: row.createdAt,
      title,
    }
  })
}

async function persistAssistantAndFiles(
  prisma: PrismaClient,
  projectId: string,
  assistantContent: string,
  files: ProjectFileSnapshot[],
): Promise<void> {
  await prisma.message.create({
    data: {
      projectId,
      role: 'assistant',
      content: assistantContent,
    },
  })

  for (const file of files) {
    await prisma.projectFile.upsert({
      where: {
        projectId_path: {
          projectId,
          path: file.path,
        },
      },
      create: {
        projectId,
        path: file.path,
        content: file.content,
      },
      update: {
        content: file.content,
      },
    })
  }
}

/** Fast path: project + user message only (no LLM). Client then calls generate. */
export async function createProject(
  prisma: PrismaClient,
  prompt: string,
): Promise<ProjectBundle> {
  const project = await prisma.$transaction(async (tx) => {
    const created = await tx.project.create({ data: {} })
    await tx.message.create({
      data: {
        projectId: created.id,
        role: 'user',
        content: prompt,
      },
    })
    return created
  })

  return getProject(prisma, project.id)
}

const generateInflight = new Map<string, Promise<ProjectBundle>>()

/**
 * Run harness for a project whose last message is still user (first turn or
 * any pending user without assistant reply). Idempotent if already complete.
 */
export async function generateReply(
  prisma: PrismaClient,
  llm: LlmClient,
  projectId: string,
): Promise<ProjectBundle> {
  const pending = generateInflight.get(projectId)
  if (pending) {
    return pending
  }

  const run = (async (): Promise<ProjectBundle> => {
  const existing = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      files: { orderBy: { path: 'asc' } },
    },
  })

  if (!existing) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'NOT_FOUND' })
  }

  const last = existing.messages.at(-1)
  if (!last || last.role !== 'user') {
    return toBundle(existing)
  }

  const quoteRaw = last.quote
  let quote: MessageQuote | undefined
  if (quoteRaw && typeof quoteRaw === 'object') {
    const record = quoteRaw as { messageId?: unknown; text?: unknown }
    if (typeof record.messageId === 'string' && typeof record.text === 'string') {
      quote = { messageId: record.messageId, text: record.text }
    }
  }

  const userChatContent = quote
    ? formatQuotedUserContent(last.content, quote)
    : last.content

  const prior = existing.messages.slice(0, -1)
  const chatMessages: ChatMessage[] = [
    ...prior.map((message) => ({
      role: message.role,
      content: message.content,
    })),
    { role: 'user', content: userChatContent },
  ]

  const files: ProjectFileSnapshot[] = existing.files.map((file) => ({
    path: file.path,
    content: file.content,
  }))

  const turn = await runHarnessTurn(llm, {
    chatMessages,
    instruction: last.content,
    files,
    quote,
  })
  await persistAssistantAndFiles(prisma, projectId, turn.assistantContent, turn.files)

  return getProject(prisma, projectId)
  })()

  generateInflight.set(projectId, run)
  try {
    return await run
  } finally {
    generateInflight.delete(projectId)
  }
}

export async function sendMessage(
  prisma: PrismaClient,
  llm: LlmClient,
  input: { projectId: string; content: string; quote?: MessageQuote },
): Promise<ProjectBundle> {
  const existing = await prisma.project.findUnique({
    where: { id: input.projectId },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      files: { orderBy: { path: 'asc' } },
    },
  })

  if (!existing) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'NOT_FOUND' })
  }

  let quote: MessageQuote | undefined
  if (input.quote) {
    const text = input.quote.text.trim()
    if (!text) {
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'BAD_REQUEST' })
    }
    const target = existing.messages.find((message) => message.id === input.quote?.messageId)
    if (!target) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'QUOTE_MESSAGE_NOT_FOUND',
      })
    }
    quote = { messageId: input.quote.messageId, text }
  }

  await prisma.message.create({
    data: {
      projectId: input.projectId,
      role: 'user',
      content: input.content,
      ...(quote ? { quote: quote as Prisma.InputJsonValue } : {}),
    },
  })

  return generateReply(prisma, llm, input.projectId)
}
