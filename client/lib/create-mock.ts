/** E2E contract mock project id. Only used when `ATOMS_USE_CREATE_MOCK=1`. */
export const E2E_MOCK_PROJECT_ID = 'e2e-mock-project'

export const isCreateMockEnabled = () => process.env.ATOMS_USE_CREATE_MOCK === '1'

export const mockCreateBatchResponse = () =>
  JSON.stringify([
    {
      result: {
        data: {
          project: {
            id: E2E_MOCK_PROJECT_ID,
            createdAt: new Date(0).toISOString(),
            messages: [],
            files: [],
          },
        },
      },
    },
  ])
