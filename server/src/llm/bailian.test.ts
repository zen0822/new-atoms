import { afterEach, describe, expect, it, vi } from 'vitest'
import { createBailianLlmClient, parseFilesJson } from './bailian.js'
import { BAILIAN_DEFAULT_MODEL_FALLBACK } from './config.js'
import { ATOMS_APP_SYSTEM_PROMPT } from './prompts.js'

describe('bailian llm client', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('falls back model and sends Bearer + system prompts', async () => {
    const calls: Array<{ url: string; init: RequestInit }> = []
    const fetchImpl: typeof fetch = async (input, init) => {
      calls.push({ url: String(input), init: init ?? {} })
      const isFiles = calls.length === 2
      const body = isFiles
        ? {
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    files: [{ path: 'index.html', content: '<h1>ok</h1>' }],
                  }),
                },
              },
            ],
          }
        : {
            choices: [{ message: { content: '已生成页面。' } }],
          }
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }

    const llm = createBailianLlmClient({
      config: {
        bailianApiKey: 'sk-test',
        bailianApiBase: 'https://example.test/v1',
        bailianModel: BAILIAN_DEFAULT_MODEL_FALLBACK,
      },
      fetchImpl,
    })

    const chat = await llm.chatCompletions({
      messages: [{ role: 'user', content: '做一个计数器' }],
    })
    expect(chat.content).toBe('已生成页面。')

    const files = await llm.generateFiles({
      instruction: '做一个计数器',
      files: [],
    })
    expect(files.files[0]?.path).toBe('index.html')

    expect(calls).toHaveLength(2)
    for (const call of calls) {
      expect(call.url).toBe('https://example.test/v1/chat/completions')
      const headers = call.init.headers as Record<string, string>
      expect(headers.authorization).toBe('Bearer sk-test')
      const body = JSON.parse(String(call.init.body)) as {
        model: string
        messages: Array<{ role: string; content: string }>
      }
      expect(body.model).toBe('deepseek-v4.1-flash')
      expect(body.messages[0]?.role).toBe('system')
    }

    const filesBody = JSON.parse(String(calls[1]?.init.body)) as {
      messages: Array<{ role: string; content: string }>
    }
    expect(filesBody.messages[0]?.content).toContain('localStorage')
    expect(filesBody.messages[0]?.content).toBe(ATOMS_APP_SYSTEM_PROMPT)
  })

  it('parseFilesJson accepts fenced JSON', () => {
    const files = parseFilesJson(
      '```json\n{"files":[{"path":"a.js","content":"1"}]}\n```',
    )
    expect(files).toEqual([{ path: 'a.js', content: '1' }])
  })
})
