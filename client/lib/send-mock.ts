import { E2E_MOCK_PROJECT_ID } from '@/lib/create-mock'
import { E2E_FIXTURE_HTML, E2E_PREVIEW_HEADING } from '@/lib/get-mock'
import type { MessageQuote } from '@/lib/trpc'

/** Marker injected into HTML after a mocked send — asserted in e2e. */
export const E2E_SEND_MARKER = 'E2E After Send'

export const E2E_SEND_HTML = E2E_FIXTURE_HTML.replace(
  E2E_PREVIEW_HEADING,
  E2E_SEND_MARKER,
)

export const isSendMockEnabled = () =>
  process.env.ATOMS_USE_SEND_MOCK === '1' || process.env.ATOMS_USE_CREATE_MOCK === '1'

export const mockSendBatchResponse = (content: string, quote?: MessageQuote | null) =>
  JSON.stringify([
    {
      result: {
        data: {
          project: {
            id: E2E_MOCK_PROJECT_ID,
            createdAt: new Date(0).toISOString(),
            messages: [
              {
                id: 'e2e-msg-user',
                role: 'user',
                content: '做一个计数器',
                quote: null,
              },
              {
                id: 'e2e-msg-assistant',
                role: 'assistant',
                content: '已生成一个简单页面，可在预览中查看。',
                quote: null,
              },
              {
                id: 'e2e-msg-user-2',
                role: 'user',
                content,
                quote: quote ?? null,
              },
              {
                id: 'e2e-msg-assistant-2',
                role: 'assistant',
                content: '已按你的说明更新页面。',
                quote: null,
              },
            ],
            files: [
              {
                path: 'index.html',
                content: E2E_SEND_HTML,
              },
            ],
          },
        },
      },
    },
  ])
