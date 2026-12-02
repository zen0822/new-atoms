import { TRPCError } from '@trpc/server'
import { LLM_FAILED, LlmFailedError, type LlmClient } from '../llm/client.js'
import type { HarnessTurnInput, HarnessTurnResult } from './types.js'

const asLlmFailed = (cause: unknown): TRPCError => {
  if (cause instanceof TRPCError) {
    return cause
  }
  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: LLM_FAILED,
    cause: cause instanceof LlmFailedError ? cause : new LlmFailedError(LLM_FAILED, { cause }),
  })
}

/**
 * Thin agent harness turn: dual outbound chat → files only.
 * Quote context must already be folded into `chatMessages` / `quote` by the caller.
 * Persistence is owned by project service; get must not call this (no replay).
 */
export async function runHarnessTurn(
  llm: LlmClient,
  input: HarnessTurnInput,
): Promise<HarnessTurnResult> {
  let assistantContent: string
  try {
    const chat = await llm.chatCompletions({
      messages: input.chatMessages,
    })
    assistantContent = chat.content
  } catch (cause) {
    throw asLlmFailed(cause)
  }

  try {
    const generated = await llm.generateFiles({
      instruction: input.instruction,
      files: input.files,
      ...(input.quote ? { quote: input.quote } : {}),
    })
    return {
      assistantContent,
      files: generated.files,
    }
  } catch (cause) {
    throw asLlmFailed(cause)
  }
}
