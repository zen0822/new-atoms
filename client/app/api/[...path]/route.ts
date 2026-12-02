import { E2E_MOCK_PROJECT_ID, isCreateMockEnabled, mockCreateBatchResponse } from '@/lib/create-mock'
import { isGetMockEnabled, mockGetBatchResponse } from '@/lib/get-mock'
import { isListMockEnabled, mockListBatchResponse } from '@/lib/list-mock'
import { isSendMockEnabled, mockSendBatchResponse } from '@/lib/send-mock'
import type { MessageQuote } from '@/lib/trpc'

export const dynamic = 'force-dynamic'

const API_UPSTREAM = process.env.ATOMS_API_PROXY ?? 'http://127.0.0.1:4000'

type RouteContext = {
  params: Promise<{ path: string[] }>
}

const procedurePath = (segments: string[]) => segments.join('/')

type BatchRecord = Record<string, unknown>

const firstBatchRecord = (parsed: unknown): BatchRecord | undefined => {
  if (Array.isArray(parsed)) {
    return parsed[0] as BatchRecord | undefined
  }
  if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>
    const nested = record['0']
    if (nested && typeof nested === 'object') {
      return nested as BatchRecord
    }
    return record
  }
  return undefined
}

const unwrapTrpcData = (value: unknown): Record<string, unknown> | undefined => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined
  }
  const record = value as Record<string, unknown>
  if (record.json && typeof record.json === 'object' && !Array.isArray(record.json)) {
    return record.json as Record<string, unknown>
  }
  return record
}

const projectIdsFromGetRequest = (req: Request): string[] => {
  const input = new URL(req.url).searchParams.get('input')
  if (!input) {
    return ['']
  }
  try {
    const parsed = JSON.parse(input) as unknown
    if (Array.isArray(parsed)) {
      return parsed.map((item) => {
        const id = unwrapTrpcData(item)?.id
        return typeof id === 'string' ? id : ''
      })
    }
    if (parsed && typeof parsed === 'object') {
      const batch = parsed as Record<string, unknown>
      const keys = Object.keys(batch)
        .filter((key) => /^\d+$/.test(key))
        .sort((left, right) => Number(left) - Number(right))
      if (keys.length) {
        return keys.map((key) => {
          const id = unwrapTrpcData(batch[key])?.id
          return typeof id === 'string' ? id : ''
        })
      }
      const id = unwrapTrpcData(parsed)?.id
      return [typeof id === 'string' ? id : '']
    }
  } catch {
    // fall through
  }
  return ['']
}

const procedureParts = (segments: string[]) =>
  procedurePath(segments)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

type SendBatchInput = {
  projectId: string
  content: string
  quote?: MessageQuote
}

const readSendBatchInput = (parsed: unknown): SendBatchInput => {
  const first = firstBatchRecord(parsed)
  const content = typeof first?.content === 'string' ? first.content : ''
  const projectId = typeof first?.projectId === 'string' ? first.projectId : ''
  const quoteRaw = first?.quote
  let quote: MessageQuote | undefined
  if (quoteRaw && typeof quoteRaw === 'object') {
    const q = quoteRaw as { messageId?: unknown; text?: unknown }
    if (typeof q.messageId === 'string' && typeof q.text === 'string') {
      quote = { messageId: q.messageId, text: q.text }
    }
  }
  return { projectId, content, quote }
}

const mockOrProxy = async (req: Request, segments: string[]) => {
  const procedures = procedureParts(segments)
  const procedure = procedures.join(',')

  if (isCreateMockEnabled() && procedures.every((part) => part === 'project.create')) {
    const rawBody = await req.text()
    return new Response(mockCreateBatchResponse(rawBody), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  if (isListMockEnabled() && procedures.every((part) => part === 'project.list')) {
    return new Response(mockListBatchResponse(), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  // Fixture e2e project ids — real /p/:cuid must hit the API.
  // httpBatchLink may coalesce StrictMode double-fetch as project.get,project.get.
  if (isGetMockEnabled() && procedures.every((part) => part === 'project.get')) {
    const ids = projectIdsFromGetRequest(req)
    const fixtureIds = ids.map((id) => id || E2E_MOCK_PROJECT_ID)
    if (fixtureIds.every((id) => id.startsWith('e2e-mock'))) {
      return new Response(mockGetBatchResponse(...fixtureIds), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }
  }

  const url = new URL(req.url)
  const dest = `${API_UPSTREAM}/${procedure}${url.search}`
  const headers = new Headers()
  const contentType = req.headers.get('content-type')
  if (contentType) {
    headers.set('content-type', contentType)
  }

  const init: RequestInit = { method: req.method, headers }
  let rawBody: string | undefined
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    rawBody = await req.text()
    init.body = rawBody
  }

  if (isSendMockEnabled() && procedures.every((part) => part === 'message.send')) {
    const parsed = rawBody ? (() => {
      try {
        return JSON.parse(rawBody) as unknown
      } catch {
        return undefined
      }
    })() : undefined
    const input = readSendBatchInput(parsed)
    if (!input.projectId || input.projectId === E2E_MOCK_PROJECT_ID) {
      return new Response(
        mockSendBatchResponse(input.content.trim() || '（空）', input.quote),
        {
          status: 200,
          headers: { 'content-type': 'application/json' },
        },
      )
    }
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
