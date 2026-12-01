import { createServer } from 'node:http'
import { mockChatCompletionsBody, mockFilesBody } from './mock-content.js'

const port = Number(process.env.LLM_MOCK_PORT ?? 4010)
const failMode = process.env.LLM_MOCK_FAIL ?? ''
const LLM_MOCK_FAIL_MESSAGE = 'LLM_MOCK_FAIL'

function sendJson(res: import('node:http').ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

function pathname(url: string | undefined): string {
  if (!url) {
    return ''
  }
  return url.split('?')[0] ?? ''
}

const server = createServer((req, res) => {
  if (req.method !== 'POST') {
    sendJson(res, 404, { error: 'not found' })
    return
  }

  const path = pathname(req.url)
  const shouldFailChat = failMode === '1' || failMode === 'chat'
  const shouldFailFiles = failMode === '1' || failMode === 'files'

  if (path === '/v1/chat/completions') {
    if (shouldFailChat) {
      sendJson(res, 500, { error: LLM_MOCK_FAIL_MESSAGE })
      return
    }
    sendJson(res, 200, mockChatCompletionsBody)
    return
  }

  if (path === '/v1/files') {
    if (shouldFailFiles) {
      sendJson(res, 500, { error: LLM_MOCK_FAIL_MESSAGE })
      return
    }
    sendJson(res, 200, mockFilesBody)
    return
  }

  sendJson(res, 404, { error: 'not found' })
})

server.listen(port, () => {
  console.log(`LLM mock listening on http://127.0.0.1:${port}`)
})
