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
