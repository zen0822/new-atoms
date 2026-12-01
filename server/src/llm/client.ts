export const LLM_FAILED = 'LLM_FAILED'

export class LlmFailedError extends Error {
  override readonly name = 'LlmFailedError'

  constructor(message = LLM_FAILED, options?: { cause?: unknown }) {
    super(message, options)
  }
}

export type GeneratedFile = {
  path: string
  content: string
}

export type LlmClient = {
  chatCompletions: (body: unknown) => Promise<{ content: string }>
  generateFiles: (body: unknown) => Promise<{ files: GeneratedFile[] }>
}

type FetchLike = typeof fetch

type CreateLlmClientOptions = {
  baseUrl: string
  fetchImpl?: FetchLike
}

async function postJson(fetchImpl: FetchLike, url: string, body: unknown): Promise<unknown> {
  let response: Response
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body ?? {}),
    })
  } catch (cause) {
    throw new LlmFailedError(LLM_FAILED, { cause })
  }

  if (!response.ok) {
    throw new LlmFailedError(LLM_FAILED)
  }

  try {
    return await response.json()
  } catch (cause) {
    throw new LlmFailedError(LLM_FAILED, { cause })
  }
}

function readAssistantContent(payload: unknown): string {
  const choices = (payload as { choices?: Array<{ message?: { content?: unknown } }> }).choices
  const content = choices?.[0]?.message?.content
  if (typeof content !== 'string' || content.length === 0) {
    throw new LlmFailedError(LLM_FAILED)
  }
  return content
}

function readFiles(payload: unknown): GeneratedFile[] {
  const files = (payload as { files?: unknown }).files
  if (!Array.isArray(files)) {
    throw new LlmFailedError(LLM_FAILED)
  }

  return files.map((file) => {
    const path = (file as { path?: unknown }).path
    const content = (file as { content?: unknown }).content
    if (typeof path !== 'string' || typeof content !== 'string') {
      throw new LlmFailedError(LLM_FAILED)
    }
    return { path, content }
  })
}

export function createLlmClient(options: CreateLlmClientOptions): LlmClient {
  const baseUrl = options.baseUrl.replace(/\/$/, '')
  const fetchImpl = options.fetchImpl ?? fetch

  return {
    async chatCompletions(body) {
      const payload = await postJson(fetchImpl, `${baseUrl}/v1/chat/completions`, body)
      return { content: readAssistantContent(payload) }
    },
    async generateFiles(body) {
      const payload = await postJson(fetchImpl, `${baseUrl}/v1/files`, body)
      return { files: readFiles(payload) }
    },
  }
}
