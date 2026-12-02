import { TRPCError } from '@trpc/server'
import type { PrismaClient } from '@prisma/client'
import { LLM_FAILED, LlmFailedError, type LlmClient } from '../llm/client.js'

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

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

type ProjectFileSnapshot = {
  path: string
  content: string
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

function asLlmFailed(cause: unknown): TRPCError {
  if (cause instanceof TRPCError) {
    return cause
  }
  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: LLM_FAILED,
    cause: cause instanceof LlmFailedError ? cause : new LlmFailedError(LLM_FAILED, { cause }),
  })
}

/** Shared create/send pipeline: chat → assistant message → files upsert. */
async function runGenerationPipeline(
  prisma: PrismaClient,
  llm: LlmClient,
  projectId: string,
  input: {
    chatMessages: ChatMessage[]
    instruction: string
    files: ProjectFileSnapshot[]
  },
): Promise<void> {
  let assistantContent: string
  try {
    const chat = await llm.chatCompletions({
      messages: input.chatMessages,
    })
    assistantContent = chat.content
  } catch (cause) {
    throw asLlmFailed(cause)
  }

  await prisma.message.create({
    data: {
      projectId,
      role: 'assistant',
      content: assistantContent,
    },
  })

  try {
    const generated = await llm.generateFiles({
      instruction: input.instruction,
      files: input.files,
    })
    for (const file of generated.files) {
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
  } catch (cause) {
    throw asLlmFailed(cause)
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

  await runGenerationPipeline(prisma, llm, project.id, {
    chatMessages: [{ role: 'user', content: prompt }],
    instruction: prompt,
    files: [],
  })

  return getProject(prisma, project.id)
}

export async function sendMessage(
  prisma: PrismaClient,
  llm: LlmClient,
  input: { projectId: string; content: string },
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

  await prisma.message.create({
    data: {
      projectId: input.projectId,
      role: 'user',
      content: input.content,
    },
  })

  const chatMessages: ChatMessage[] = [
    ...existing.messages.map((message) => ({
      role: message.role,
      content: message.content,
    })),
    { role: 'user', content: input.content },
  ]

  const files: ProjectFileSnapshot[] = existing.files.map((file) => ({
    path: file.path,
    content: file.content,
  }))

  await runGenerationPipeline(prisma, llm, input.projectId, {
    chatMessages,
    instruction: input.content,
    files,
  })

  return getProject(prisma, input.projectId)
}
