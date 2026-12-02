import { isCreateMockEnabled, mockCreateBatchResponse } from '@/lib/create-mock'
import { isGetMockEnabled, mockGetBatchResponse } from '@/lib/get-mock'
import { isSendMockEnabled, mockSendBatchResponse } from '@/lib/send-mock'

export const dynamic = 'force-dynamic'

const API_UPSTREAM = process.env.ATOMS_API_PROXY ?? 'http://127.0.0.1:4000'

type RouteContext = {
  params: Promise<{ path: string[] }>
}

const procedurePath = (segments: string[]) => segments.join('/')

const readBatchContent = async (req: Request): Promise<string> => {
  const raw = await req.text()
  try {
    const parsed = JSON.parse(raw) as unknown
    if (Array.isArray(parsed)) {
      const first = parsed[0] as { content?: unknown } | undefined
      return typeof first?.content === 'string' ? first.content : ''
    }
    if (parsed && typeof parsed === 'object') {
      const record = parsed as Record<string, { content?: unknown }>
      const first = record['0'] ?? Object.values(record)[0]
      if (typeof first?.content === 'string') {
        return first.content
      }
      if ('content' in record && typeof record.content === 'string') {
        return record.content
      }
    }
  } catch {
    // fall through
  }
  return ''
}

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

  if (isSendMockEnabled() && procedurePath(segments) === 'message.send') {
    const content = await readBatchContent(req)
    return new Response(mockSendBatchResponse(content.trim() || '（空）'), {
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
