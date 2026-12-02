import { PrismaClient } from '@prisma/client'
import {
  LLM_FAILED,
  LlmFailedError,
  type GeneratedFile,
  type LlmClient,
} from '../llm/client.js'
import { quoteAssistantContent } from '../llm/quote-reply.js'
import { appRouter } from '../trpc/router.js'

/** Deterministic files for unit tests only — not product mock templates. */
export const STUB_ASSISTANT_CONTENT =
  '已根据你的描述生成一个可预览的计数器页面（index.html / styles.css / app.js）。'

const stubHtml = `<!DOCTYPE html>
<html lang="zh-CN">
  <head><meta charset="utf-8" /><title>stub</title></head>
  <body data-app="counter">
    <main class="wrap"><h1>计数器</h1><button id="count" type="button">0</button></main>
  </body>
</html>
`

const stubCss = `body { margin: 0; font-family: system-ui, sans-serif; }
.wrap { min-height: 100vh; display: grid; place-content: center; }
`

const stubJs = `const button = document.getElementById('count')
let n = 0
button?.addEventListener('click', () => { n += 1; button.textContent = String(n) })
`

export const STUB_FILES: GeneratedFile[] = [
  { path: 'index.html', content: stubHtml },
  { path: 'styles.css', content: stubCss },
  { path: 'app.js', content: stubJs },
]

/** @deprecated use STUB_* — kept for older test imports */
export const MOCK_ASSISTANT_CONTENT = STUB_ASSISTANT_CONTENT
export const MOCK_FILES = STUB_FILES

export type CallCounts = {
  chat: number
  files: number
}

export type CapturedLlmBodies = {
  chat: unknown[]
  files: unknown[]
}

type StubOptions = {
  failChat?: boolean
  failFiles?: boolean
}

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

export function createMockLlm(options: StubOptions = {}): {
  llm: LlmClient
  counts: CallCounts
  bodies: CapturedLlmBodies
} {
  const counts: CallCounts = { chat: 0, files: 0 }
  const bodies: CapturedLlmBodies = { chat: [], files: [] }

  const llm: LlmClient = {
    async chatCompletions(body) {
      counts.chat += 1
      bodies.chat.push(body)
      if (options.failChat) {
        throw new LlmFailedError(LLM_FAILED)
      }
      const messages = (body as { messages?: Array<{ role?: string; content?: string }> })
        .messages
      const lastUser = [...(messages ?? [])].reverse().find((message) => message.role === 'user')
      const content = lastUser?.content ?? ''
      const quoted = content.match(/^引用：\n([\s\S]*?)\n\n/)
      if (quoted?.[1]) {
        return { content: quoteAssistantContent(quoted[1].trim()) }
      }
      return { content: STUB_ASSISTANT_CONTENT }
    },
    async generateFiles(body) {
      counts.files += 1
      bodies.files.push(body)
      if (options.failFiles) {
        throw new LlmFailedError(LLM_FAILED)
      }
      const quoteText = (body as { quote?: { text?: string } }).quote?.text
      if (typeof quoteText === 'string' && quoteText.trim()) {
        const html = stubHtml.replace(
          /<main([^>]*)>/,
          `<main$1><p data-quote="1" class="fix-banner">引用原文：${escapeHtml(quoteText.trim())}</p>`,
        )
        return {
          files: [
            { path: 'index.html', content: html },
            { path: 'styles.css', content: stubCss },
            { path: 'app.js', content: stubJs },
          ],
        }
      }
      return { files: STUB_FILES.map((file) => ({ ...file })) }
    },
  }

  return { llm, counts, bodies }
}

export function createCaller(prisma: PrismaClient, llm: LlmClient) {
  return appRouter.createCaller({ prisma, llm })
}

/** create shell then generate — for tests that need a ready project. */
export async function createReadyProject(
  caller: ReturnType<typeof createCaller>,
  prompt: string,
) {
  const { project: created } = await caller.project.create({ prompt })
  const { project } = await caller.project.generate({ id: created.id })
  return project
}

export async function deleteProject(prisma: PrismaClient, id: string) {
  await prisma.project.deleteMany({ where: { id } })
}
