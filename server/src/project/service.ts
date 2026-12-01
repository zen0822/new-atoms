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

  let assistantContent: string
  try {
    const chat = await llm.chatCompletions({
      messages: [{ role: 'user', content: prompt }],
    })
    assistantContent = chat.content
  } catch (cause) {
    throw asLlmFailed(cause)
  }

  await prisma.message.create({
    data: {
      projectId: project.id,
      role: 'assistant',
      content: assistantContent,
    },
  })

  try {
    const generated = await llm.generateFiles({
      instruction: prompt,
      files: [],
    })
    for (const file of generated.files) {
      await prisma.projectFile.upsert({
        where: {
          projectId_path: {
            projectId: project.id,
            path: file.path,
          },
        },
        create: {
          projectId: project.id,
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

  return getProject(prisma, project.id)
}
