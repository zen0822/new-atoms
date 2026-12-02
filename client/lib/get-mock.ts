import { E2E_MOCK_PROJECT_ID } from '@/lib/create-mock'
import {
  buildExamProject,
  examKindFromProjectId,
  filesForExamKind,
} from '@/lib/exam-fixtures'

/** E2E fixture HTML heading — asserted in Playwright (legacy direct /p load). */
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

const legacyGetProject = () => ({
  id: E2E_MOCK_PROJECT_ID,
  createdAt: new Date(0).toISOString(),
  messages: [
    {
      id: 'e2e-msg-user',
      role: 'user' as const,
      content: '做一个计数器',
      quote: null,
    },
    {
      id: 'e2e-msg-assistant',
      role: 'assistant' as const,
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
})

const projectForId = (projectId: string) => {
  const kind = examKindFromProjectId(projectId)
  if (kind == null) {
    return legacyGetProject()
  }
  return {
    ...buildExamProject(
      kind === 'game2048'
        ? '创建2048游戏'
        : kind === 'todo'
          ? '创建待办任务'
          : '做一个计数器',
      projectId,
    ),
    files: filesForExamKind(kind),
  }
}

/** One or many ids (httpBatchLink may coalesce StrictMode double-get). */
export const mockGetBatchResponse = (...projectIds: string[]) => {
  const ids = projectIds.length ? projectIds : [E2E_MOCK_PROJECT_ID]
  return JSON.stringify(
    ids.map((projectId) => ({
      result: {
        data: {
          project: projectForId(projectId || E2E_MOCK_PROJECT_ID),
        },
      },
    })),
  )
}
