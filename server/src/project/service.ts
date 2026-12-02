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

export async function createProject(
  prisma: PrismaClient,
  llm: LlmClient,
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

  const turn = await runHarnessTurn(llm, {
    chatMessages: [{ role: 'user', content: prompt }],
    instruction: prompt,
    files: [],
  })
  await persistAssistantAndFiles(prisma, project.id, turn.assistantContent, turn.files)

  return getProject(prisma, project.id)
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

  const userChatContent = quote
    ? formatQuotedUserContent(input.content, quote)
    : input.content

  const chatMessages: ChatMessage[] = [
    ...existing.messages.map((message) => ({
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
    instruction: input.content,
    files,
    quote,
  })
  await persistAssistantAndFiles(prisma, input.projectId, turn.assistantContent, turn.files)

  return getProject(prisma, input.projectId)
}
