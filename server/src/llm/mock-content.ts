export const MOCK_ASSISTANT_CONTENT =
  '已根据你的描述生成一个可预览的计数器页面（index.html）。'

export const MOCK_INDEX_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Atoms mock counter</title>
  </head>
  <body>
    <h1>计数器</h1>
    <button id="count" type="button">0</button>
    <script>
      const button = document.getElementById('count')
      let n = 0
      button.addEventListener('click', () => {
        n += 1
        button.textContent = String(n)
      })
    </script>
  </body>
</html>
`

export const MOCK_FILES = [{ path: 'index.html', content: MOCK_INDEX_HTML }]

export const mockChatCompletionsBody = {
  id: 'chatcmpl-mock',
  object: 'chat.completion',
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content: MOCK_ASSISTANT_CONTENT,
      },
      finish_reason: 'stop',
    },
  ],
}

export const mockFilesBody = {
  files: MOCK_FILES,
}

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const lastUserContent = (body: unknown): string => {
  const messages = (body as { messages?: Array<{ role?: string; content?: unknown }> }).messages
  if (!Array.isArray(messages)) {
    return ''
  }
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (message?.role === 'user' && typeof message.content === 'string') {
      return message.content
    }
  }
  return ''
}

/** Quote text from files `quote.text`, or from chat user content `引用：\\n…\\n\\n`. */
export const extractQuoteText = (body: unknown): string => {
  const quoteText = (body as { quote?: { text?: unknown } }).quote?.text
  if (typeof quoteText === 'string' && quoteText.trim()) {
    return quoteText.trim()
  }

  const content = lastUserContent(body)
  const matched = content.match(/^引用：\n([\s\S]*?)\n\n/)
  return matched?.[1]?.trim() ?? ''
}

export const quoteAssistantContent = (quoteText: string) =>
  `已按你引用的原文更新了页面：「${quoteText}」。`

export const quoteIndexHtml = (quoteText: string) => `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Atoms quote update</title>
  </head>
  <body>
    <h1>已按引用更新</h1>
    <p>引用原文：${escapeHtml(quoteText)}</p>
  </body>
</html>
`

export const chatCompletionsBodyFor = (request: unknown) => {
  const quoteText = extractQuoteText(request)
  if (!quoteText) {
    return mockChatCompletionsBody
  }
  return {
    ...mockChatCompletionsBody,
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content: quoteAssistantContent(quoteText),
        },
        finish_reason: 'stop',
      },
    ],
  }
}

export const filesBodyFor = (request: unknown) => {
  const quoteText = extractQuoteText(request)
  if (!quoteText) {
    return mockFilesBody
  }
  return {
    files: [{ path: 'index.html', content: quoteIndexHtml(quoteText) }],
  }
}
