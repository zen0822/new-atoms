import { isCreateMockEnabled, mockCreateBatchResponse } from '@/lib/create-mock'
import { isGetMockEnabled, mockGetBatchResponse } from '@/lib/get-mock'

export const dynamic = 'force-dynamic'

const API_UPSTREAM = process.env.ATOMS_API_PROXY ?? 'http://127.0.0.1:4000'

type RouteContext = {
  params: Promise<{ path: string[] }>
}

const procedurePath = (segments: string[]) => segments.join('/')

const mockOrProxy = async (req: Request, segments: string[]) => {
  if (isCreateMockEnabled() && procedurePath(segments) === 'project.create') {
    return new Response(mockCreateBatchResponse(), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  if (isGetMockEnabled() && procedurePath(segments) === 'project.get') {
    return new Response(mockGetBatchResponse(), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  const url = new URL(req.url)
  const dest = `${API_UPSTREAM}/${procedurePath(segments)}${url.search}`
  const headers = new Headers()
  const contentType = req.headers.get('content-type')
  if (contentType) {
    headers.set('content-type', contentType)
  }

  const init: RequestInit = { method: req.method, headers }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = await req.text()
  }

  const upstream = await fetch(dest, init)
  return new Response(await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') ?? 'application/json',
    },
  })
}

export const GET = async (req: Request, context: RouteContext) => {
  const { path } = await context.params
  return mockOrProxy(req, path)
}

export const POST = async (req: Request, context: RouteContext) => {
  const { path } = await context.params
  return mockOrProxy(req, path)
}
