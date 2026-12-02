import { describe, expect, it } from 'vitest'
import {
  BAILIAN_DEFAULT_MODEL_FALLBACK,
  resolveBailianModel,
  resolveLlmRuntimeConfig,
} from './config.js'

describe('llm-provider', () => {
  it('uses BAILIAN_DEFAULT_MODEL or deepseek-v4.1-flash fallback', () => {
    expect(resolveBailianModel({})).toBe(BAILIAN_DEFAULT_MODEL_FALLBACK)
    expect(resolveBailianModel({ BAILIAN_DEFAULT_MODEL: 'qwen-plus' })).toBe('qwen-plus')
  })

  it('resolveLlmRuntimeConfig reads key and base', () => {
    const config = resolveLlmRuntimeConfig({
      BAILIAN_API_KEY: 'sk-x',
      BAILIAN_API_BASE: 'https://example.test/v1/',
    })
    expect(config.bailianApiKey).toBe('sk-x')
    expect(config.bailianApiBase).toBe('https://example.test/v1')
    expect(config.bailianModel).toBe(BAILIAN_DEFAULT_MODEL_FALLBACK)
  })
})
