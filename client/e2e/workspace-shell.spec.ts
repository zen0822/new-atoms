import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'

test('workspace-shell', async ({ page }) => {
  await page.goto(`/p/${E2E_MOCK_PROJECT_ID}`)

  await expect(page.getByTestId('workspace-shell')).toBeVisible()
  await expect(page.getByTestId('workspace-messages')).toContainText('做一个计数器')
  await expect(page.getByTestId('workspace-messages')).toContainText(
    '已生成一个简单页面，可在预览中查看。',
  )

  await expect(page.getByTestId('workspace-tab-code')).toBeVisible()
  await expect(page.getByTestId('workspace-tab-preview')).toBeVisible()

  await page.getByTestId('workspace-tab-code').click()
  await expect(page.getByTestId('workspace-code')).toBeVisible()

  await page.getByTestId('workspace-tab-preview').click()
  await expect(page.getByTestId('workspace-preview')).toBeVisible()
})
