import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'
import { mockSendBatchResponse } from '../lib/send-mock'

test('workspace-send-pending', async ({ page }) => {
  let sendCount = 0

  await page.route('**/message.send**', async (route) => {
    sendCount += 1
    await new Promise((resolve) => setTimeout(resolve, 800))
    const postData = route.request().postData() ?? ''
    let content = '延迟发送'
    try {
      const parsed = JSON.parse(postData) as unknown
      if (Array.isArray(parsed)) {
        const first = parsed[0] as { content?: string } | undefined
        if (typeof first?.content === 'string') {
          content = first.content
        }
      } else if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, { content?: unknown }>
        const first = record['0'] ?? Object.values(record)[0]
        if (typeof first?.content === 'string') {
          content = first.content
        }
      }
    } catch {
      // keep default
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: mockSendBatchResponse(content),
    })
  })

  await page.goto(`/p/${E2E_MOCK_PROJECT_ID}`)
  await page.getByTestId('workspace-composer-input').fill('延迟发送')
  const send = page.getByTestId('workspace-send')
  await send.click()
  await expect(send).toBeDisabled()
  await expect(send).toHaveText('发送中…')
  await send.click({ force: true })
  await expect(page.getByTestId('workspace-messages')).toContainText('延迟发送')
  expect(sendCount).toBe(1)
})
