export const BAILIAN_DEFAULT_MODEL_FALLBACK = 'deepseek-v4.1-flash'

export const BAILIAN_API_BASE_FALLBACK =
  'https://dashscope.aliyuncs.com/compatible-mode/v1'

export type LlmRuntimeConfig = {
  bailianApiKey?: string
  bailianApiBase: string
  bailianModel: string
}

export const resolveBailianModel = (env: NodeJS.ProcessEnv = process.env) =>
  env.BAILIAN_DEFAULT_MODEL?.trim() || BAILIAN_DEFAULT_MODEL_FALLBACK

export const resolveBailianApiBase = (env: NodeJS.ProcessEnv = process.env) =>
  (env.BAILIAN_API_BASE?.trim() || BAILIAN_API_BASE_FALLBACK).replace(/\/$/, '')

export const resolveLlmRuntimeConfig = (
  env: NodeJS.ProcessEnv = process.env,
): LlmRuntimeConfig => ({
  bailianApiKey: env.BAILIAN_API_KEY?.trim() || undefined,
  bailianApiBase: resolveBailianApiBase(env),
  bailianModel: resolveBailianModel(env),
})
