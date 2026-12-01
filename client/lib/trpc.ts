import { createTRPCClient, httpBatchLink } from '@trpc/client'

/**
 * Browser tRPC base URL.
 * Production: same-origin `/api` (nginx strips `/api` → atoms-api).
 * Local: Next `/api` route proxies to `http://127.0.0.1:4000` unless
 * `ATOMS_USE_CREATE_MOCK=1` (e2e contract mock).
 */
export const trpcUrl = process.env.NEXT_PUBLIC_TRPC_URL ?? '/api'

type CreateResult = {
  project: { id: string }
}

type AtomsTrpc = {
  project: {
    create: {
      mutate: (input: { prompt: string }) => Promise<CreateResult>
    }
  }
}

export const trpc = createTRPCClient({
  links: [httpBatchLink({ url: trpcUrl })],
}) as unknown as AtomsTrpc

export const createProject = (prompt: string) =>
  trpc.project.create.mutate({ prompt })
