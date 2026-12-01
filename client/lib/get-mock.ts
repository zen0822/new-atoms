import { E2E_MOCK_PROJECT_ID } from '@/lib/create-mock'

/** E2E fixture HTML heading — asserted in Playwright. */
export const E2E_PREVIEW_HEADING = 'E2E Preview Hello'

export const E2E_FIXTURE_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Atoms E2E</title>
  </head>
  <body>
    <h1>${E2E_PREVIEW_HEADING}</h1>
  </body>
</html>
`

export const isGetMockEnabled = () =>
  process.env.ATOMS_USE_GET_MOCK === '1' || process.env.ATOMS_USE_CREATE_MOCK === '1'

export const mockGetBatchResponse = () =>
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
            ],
            files: [
              {
                path: 'index.html',
                content: E2E_FIXTURE_HTML,
              },
            ],
          },
        },
      },
    },
  ])
