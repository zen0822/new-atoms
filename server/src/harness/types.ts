export type MessageQuote = {
  messageId: string
  text: string
}

export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type ProjectFileSnapshot = {
  path: string
  content: string
}

export type HarnessTurnInput = {
  chatMessages: ChatMessage[]
  instruction: string
  files: ProjectFileSnapshot[]
  quote?: MessageQuote
}

export type HarnessTurnResult = {
  assistantContent: string
  files: ProjectFileSnapshot[]
}
