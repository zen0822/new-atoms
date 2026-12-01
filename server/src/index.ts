import { createServer } from 'node:http'

const port = Number(process.env.PORT ?? 4000)

const server = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, service: '@atoms/server' }))
    return
  }

  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
  res.end('not found')
})

server.listen(port, () => {
  console.log(`@atoms/server listening on http://127.0.0.1:${port} (GET /health)`)
})
