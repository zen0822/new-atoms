import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'
import { E2E_PREVIEW_HEADING } from '../lib/get-mock'

test('workspace-preview-code', async ({ page }) => {
  await page.goto(`/p/${E2E_MOCK_PROJECT_ID}`)

  await page.getByTestId('workspace-tab-preview').click()
  const preview = page.getByTestId('workspace-preview')
  await expect(preview).toBeVisible()
  await expect(
    preview.contentFrame().getByRole('heading', { name: E2E_PREVIEW_HEADING }),
  ).toBeVisible()

  await page.getByTestId('workspace-tab-code').click()
  const code = page.getByTestId('workspace-code')
  await expect(code).toBeVisible()
  await expect(code).toContainText(E2E_PREVIEW_HEADING)
  await expect(code.locator('textarea')).toHaveCount(0)
  await expect(code.locator('[contenteditable="true"]')).toHaveCount(0)
  await expect(code.locator('code')).toHaveCount(1)
})
