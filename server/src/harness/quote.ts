import type { MessageQuote } from './types.js'

/** Assemble outbound user turn: quote text first, then the question. */
export const formatQuotedUserContent = (content: string, quote: MessageQuote): string =>
  `引用：\n${quote.text}\n\n${content}`
