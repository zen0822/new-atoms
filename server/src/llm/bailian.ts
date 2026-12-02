import type { GeneratedFile, LlmClient } from './client.js'
import { LlmFailedError, LLM_FAILED } from './client.js'
import type { LlmRuntimeConfig } from './config.js'
import { ATOMS_APP_SYSTEM_PROMPT, ATOMS_CHAT_SYSTEM_PROMPT } from './prompts.js'

type FetchLike = typeof fetch

type BailianOptions = {
  config: Pick<LlmRuntimeConfig, 'bailianApiKey' | 'bailianApiBase' | 'bailianModel'>
  fetchImpl?: FetchLike
}

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

const postChat = async (
  fetchImpl: FetchLike,
  options: BailianOptions,
  messages: ChatMessage[],
): Promise<string> => {
  const apiKey = options.config.bailianApiKey
  if (!apiKey) {
    throw new LlmFailedError(LLM_FAILED)
  }

  let response: Response
  try {
    response = await fetchImpl(`${options.config.bailianApiBase}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json; charset=utf-8',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: options.config.bailianModel,
        messages,
      }),
    })
  } catch (cause) {
    throw new LlmFailedError(LLM_FAILED, { cause })
  }

  if (!response.ok) {
    throw new LlmFailedError(LLM_FAILED)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch (cause) {
    throw new LlmFailedError(LLM_FAILED, { cause })
  }

  const content = (
    payload as { choices?: Array<{ message?: { content?: unknown } }> }
  ).choices?.[0]?.message?.content
  if (typeof content !== 'string' || content.length === 0) {
    throw new LlmFailedError(LLM_FAILED)
  }
  return content
}

const stripJsonFence = (raw: string) => {
  const trimmed = raw.trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/i)
  return (fenced?.[1] ?? trimmed).trim()
}

export const parseFilesJson = (raw: string): GeneratedFile[] => {
  let parsed: unknown
  try {
    parsed = JSON.parse(stripJsonFence(raw))
  } catch (cause) {
    throw new LlmFailedError(LLM_FAILED, { cause })
  }

  const files = (parsed as { files?: unknown }).files
  if (!Array.isArray(files) || files.length === 0) {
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

const filesUserContent = (body: unknown): string => {
  const record = (body ?? {}) as {
    instruction?: unknown
    files?: unknown
    quote?: { text?: unknown }
  }
  const instruction =
    typeof record.instruction === 'string' ? record.instruction : JSON.stringify(body ?? {})
  const quoteText =
    record.quote && typeof record.quote.text === 'string' ? record.quote.text : ''
  const existing = Array.isArray(record.files) ? record.files : []
  const fileBlob = existing
    .map((file) => {
      const path = (file as { path?: unknown }).path
      const content = (file as { content?: unknown }).content
      if (typeof path !== 'string' || typeof content !== 'string') {
        return ''
      }
      return `--- ${path} ---\n${content}`
    })
    .filter(Boolean)
    .join('\n\n')

  return [
    `Instruction:\n${instruction}`,
    quoteText ? `Quoted context:\n${quoteText}` : '',
    fileBlob ? `Existing files:\n${fileBlob}` : 'Existing files: (none)',
    'Return ONLY the JSON object with files.',
  ]
    .filter(Boolean)
    .join('\n\n')
}

const chatMessagesFromBody = (body: unknown): ChatMessage[] => {
  const messages = (body as { messages?: Array<{ role?: string; content?: unknown }> }).messages
  const mapped: ChatMessage[] = []
  if (Array.isArray(messages)) {
    for (const message of messages) {
      if (
        (message.role === 'user' || message.role === 'assistant' || message.role === 'system') &&
        typeof message.content === 'string' &&
        message.content.length > 0
      ) {
        mapped.push({ role: message.role, content: message.content })
      }
    }
  }
  if (mapped.length === 0) {
    mapped.push({
      role: 'user',
      content: typeof body === 'string' ? body : JSON.stringify(body ?? {}),
    })
  }
  return [{ role: 'system', content: ATOMS_CHAT_SYSTEM_PROMPT }, ...mapped]
}

export function createBailianLlmClient(options: BailianOptions): LlmClient {
  const fetchImpl = options.fetchImpl ?? fetch

  return {
    async chatCompletions(body) {
      const content = await postChat(fetchImpl, options, chatMessagesFromBody(body))
      return { content }
    },
    async generateFiles(body) {
      const raw = await postChat(fetchImpl, options, [
        { role: 'system', content: ATOMS_APP_SYSTEM_PROMPT },
        { role: 'user', content: filesUserContent(body) },
      ])
      return { files: parseFilesJson(raw) }
    },
  }
}
