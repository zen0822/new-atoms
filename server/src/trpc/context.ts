import type { PrismaClient } from '@prisma/client'
import type { LlmClient } from '../llm/client.js'
import { LlmFailedError, LLM_FAILED } from '../llm/client.js'
import { createBailianLlmClient } from '../llm/bailian.js'
import { resolveLlmRuntimeConfig } from '../llm/config.js'
import { prisma } from '../db.js'

export type AppContext = {
  prisma: PrismaClient
  llm: LlmClient
}

export function createLlmClientFromEnv(
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl?: typeof fetch,
): LlmClient {
  const config = resolveLlmRuntimeConfig(env)
  if (!config.bailianApiKey) {
    throw new LlmFailedError(`${LLM_FAILED}: BAILIAN_API_KEY is required`)
  }
  return createBailianLlmClient({
    config: {
      bailianApiKey: config.bailianApiKey,
      bailianApiBase: config.bailianApiBase,
      bailianModel: config.bailianModel,
    },
    fetchImpl,
  })
}

export function createAppContext(overrides?: Partial<AppContext>): AppContext {
  return {
    prisma: overrides?.prisma ?? prisma,
    llm: overrides?.llm ?? createLlmClientFromEnv(),
  }
}
