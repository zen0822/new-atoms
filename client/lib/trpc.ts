import { createTRPCClient, httpBatchLink } from '@trpc/client'

/**
 * Browser tRPC base URL.
 * Production: same-origin `/api` (nginx strips `/api` → atoms-api).
 * Local: Next `/api` route proxies to `http://127.0.0.1:4000` unless
 * `ATOMS_USE_CREATE_MOCK=1` (e2e contract mock).
 */
export const trpcUrl = process.env.NEXT_PUBLIC_TRPC_URL ?? '/api'

export type ProjectMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  quote: unknown
}

export type ProjectFile = {
  path: string
  content: string
}

export type Project = {
  id: string
  createdAt: string
  messages: ProjectMessage[]
  files: ProjectFile[]
}

type CreateResult = {
  project: { id: string }
}

type GetResult = {
  project: Project
}

type SendResult = {
  project: Project
}

type AtomsTrpc = {
  project: {
    create: {
      mutate: (input: { prompt: string }) => Promise<CreateResult>
    }
    get: {
      query: (input: { id: string }) => Promise<GetResult>
    }
  }
  message: {
    send: {
      mutate: (input: { projectId: string; content: string }) => Promise<SendResult>
    }
  }
}

export const trpc = createTRPCClient({
  links: [httpBatchLink({ url: trpcUrl })],
}) as unknown as AtomsTrpc

export const createProject = (prompt: string) =>
  trpc.project.create.mutate({ prompt })

export const getProject = (id: string) => trpc.project.get.query({ id })

export const sendMessage = (projectId: string, content: string) =>
  trpc.message.send.mutate({ projectId, content })
