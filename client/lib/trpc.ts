import { createTRPCClient, httpBatchLink } from '@trpc/client'

/**
 * Browser tRPC base URL.
 * Production: same-origin `/api` (nginx strips `/api` → atoms-api).
 * Local: Next `/api` route proxies to `http://127.0.0.1:4000` unless
 * `ATOMS_USE_CREATE_MOCK=1` (e2e contract mock).
 */
export const trpcUrl = process.env.NEXT_PUBLIC_TRPC_URL ?? '/api'

export type MessageQuote = {
  messageId: string
  text: string
}

export type ProjectMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  quote: MessageQuote | null | unknown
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

export type ProjectListItem = {
  id: string
  createdAt: string
  title: string
}

type CreateResult = {
  project: { id: string }
}

type GetResult = {
  project: Project
}

type ListResult = {
  projects: ProjectListItem[]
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
    generate: {
      mutate: (input: { id: string }) => Promise<GetResult>
    }
    list: {
      query: () => Promise<ListResult>
    }
  }
  message: {
    send: {
      mutate: (input: {
        projectId: string
        content: string
        quote?: MessageQuote
      }) => Promise<SendResult>
    }
  }
}

export const trpc = createTRPCClient({
  links: [httpBatchLink({ url: trpcUrl })],
}) as unknown as AtomsTrpc

export const createProject = (prompt: string) =>
  trpc.project.create.mutate({ prompt })

export const getProject = (id: string) => trpc.project.get.query({ id })

export const generateProject = (id: string) =>
  trpc.project.generate.mutate({ id })

export const listProjects = () => trpc.project.list.query()

export const sendMessage = (
  projectId: string,
  content: string,
  quote?: MessageQuote,
) => trpc.message.send.mutate({ projectId, content, ...(quote ? { quote } : {}) })

export const asMessageQuote = (value: unknown): MessageQuote | null => {
  if (!value || typeof value !== 'object') {
    return null
  }
  const record = value as { messageId?: unknown; text?: unknown }
  if (typeof record.messageId !== 'string' || typeof record.text !== 'string') {
    return null
  }
  return { messageId: record.messageId, text: record.text }
}
