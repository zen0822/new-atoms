import { E2E_MOCK_PROJECT_ID } from '@/lib/create-mock'
import { examProjectIdForKind } from '@/lib/exam-fixtures'

export const isListMockEnabled = () =>
  process.env.ATOMS_USE_LIST_MOCK === '1' || process.env.ATOMS_USE_CREATE_MOCK === '1'

export const mockListBatchResponse = () =>
  JSON.stringify([
    {
      result: {
        data: {
          projects: [
            {
              id: examProjectIdForKind('game2048'),
              createdAt: new Date(2).toISOString(),
              title: '创建2048游戏',
            },
            {
              id: examProjectIdForKind('counter'),
              createdAt: new Date(1).toISOString(),
              title: '做一个计数器',
            },
            {
              id: E2E_MOCK_PROJECT_ID,
              createdAt: new Date(0).toISOString(),
              title: '做一个计数器',
            },
          ],
        },
      },
    },
  ])
