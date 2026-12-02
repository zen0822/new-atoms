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
