import {
  buildExamProject,
  detectExamKind,
  examProjectIdForKind,
} from '@/lib/exam-fixtures'

/** Legacy e2e project id (direct /p navigation + default get fixture). */
export const E2E_MOCK_PROJECT_ID = 'e2e-mock-project'

export const isCreateMockEnabled = () => process.env.ATOMS_USE_CREATE_MOCK === '1'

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

const promptFromCreateBody = (rawBody: string | undefined): string => {
  if (!rawBody) {
    return ''
  }
  try {
    const parsed = JSON.parse(rawBody) as unknown
    if (Array.isArray(parsed)) {
      const prompt = unwrapTrpcData(parsed[0])?.prompt
      return typeof prompt === 'string' ? prompt : ''
    }
    if (parsed && typeof parsed === 'object') {
      const record = parsed as Record<string, unknown>
      const prompt =
        unwrapTrpcData(record['0'])?.prompt ?? unwrapTrpcData(parsed)?.prompt
      return typeof prompt === 'string' ? prompt : ''
    }
  } catch {
    // fall through
  }
  return ''
}

export const mockCreateBatchResponse = (rawBody?: string) => {
  const prompt = promptFromCreateBody(rawBody).trim() || '做一个计数器'
  const kind = detectExamKind(prompt)
  const full = buildExamProject(prompt, examProjectIdForKind(kind))
  // Match server fast-create: user message only; workspace get/generate fills the rest.
  const project = {
    ...full,
    messages: full.messages.filter((message) => message.role === 'user'),
    files: [] as typeof full.files,
  }
  return JSON.stringify([
    {
      result: {
        data: {
          project,
        },
      },
    },
  ])
}
