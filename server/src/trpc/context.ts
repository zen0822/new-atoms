import type { PrismaClient } from '@prisma/client'
import type { LlmClient } from '../llm/client.js'
import { createLlmClient } from '../llm/client.js'
import { prisma } from '../db.js'

export type AppContext = {
  prisma: PrismaClient
  llm: LlmClient
}

export function createAppContext(overrides?: Partial<AppContext>): AppContext {
  const baseUrl = process.env.LLM_BASE_URL ?? 'http://127.0.0.1:4010'
  return {
    prisma: overrides?.prisma ?? prisma,
    llm: overrides?.llm ?? createLlmClient({ baseUrl }),
  }
}
