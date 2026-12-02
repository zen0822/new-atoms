import { createServer } from 'node:http'
import { createHTTPHandler } from '@trpc/server/adapters/standalone'
import './load-env.js'
import { createAppContext } from './trpc/context.js'
import { appRouter } from './trpc/router.js'

const port = Number(process.env.PORT ?? 4000)

const trpcHandler = createHTTPHandler({
  router: appRouter,
  createContext: () => createAppContext(),
})

const server = createServer((req, res) => {
  const path = req.url?.split('?')[0]
  if (path === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, service: '@atoms/server' }))
    return
  }

  trpcHandler(req, res)
})

server.listen(port, () => {
  console.log(`@atoms/server listening on http://127.0.0.1:${port}`)
  console.log(
    'GET /health · tRPC /project.create · /project.generate · /project.get · /message.send',
  )
})
