import { PrismaClient } from '@prisma/client'
import { createLlmClient, type LlmClient } from '../llm/client.js'
import {
  MOCK_ASSISTANT_CONTENT,
  MOCK_FILES,
  mockChatCompletionsBody,
  mockFilesBody,
} from '../llm/mock-content.js'
import { appRouter } from '../trpc/router.js'

export { MOCK_ASSISTANT_CONTENT, MOCK_FILES }

export type CallCounts = {
  chat: number
  files: number
}

type MockFetchOptions = {
  failChat?: boolean
  failFiles?: boolean
}

export function createMockLlm(options: MockFetchOptions = {}): {
  llm: LlmClient
  counts: CallCounts
} {
  const counts: CallCounts = { chat: 0, files: 0 }

  const fetchImpl: typeof fetch = async (input) => {
    const url = String(input)

    if (url.includes('/v1/chat/completions')) {
      counts.chat += 1
      if (options.failChat) {
        return new Response(JSON.stringify({ error: 'chat failed' }), { status: 500 })
      }
      return new Response(JSON.stringify(mockChatCompletionsBody), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }

    if (url.includes('/v1/files')) {
      counts.files += 1
      if (options.failFiles) {
        return new Response(JSON.stringify({ error: 'files failed' }), { status: 500 })
      }
      return new Response(JSON.stringify(mockFilesBody), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }

    return new Response('not found', { status: 404 })
  }

  return {
    llm: createLlmClient({ baseUrl: 'http://llm.test', fetchImpl }),
    counts,
  }
}

export function createCaller(prisma: PrismaClient, llm: LlmClient) {
  return appRouter.createCaller({ prisma, llm })
}

export async function deleteProject(prisma: PrismaClient, id: string) {
  await prisma.project.deleteMany({ where: { id } })
}
