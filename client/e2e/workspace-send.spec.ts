import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'
import { E2E_SEND_MARKER } from '../lib/send-mock'

test('workspace-send', async ({ page }) => {
  await page.goto(`/p/${E2E_MOCK_PROJECT_ID}`)
  await expect(page.getByTestId('workspace-shell')).toBeVisible()

  const send = page.getByTestId('workspace-send')
  await expect(send).toBeDisabled()

  const input = page.getByTestId('workspace-composer-input')
  await input.fill('把标题改成发送后')
  await expect(send).toBeEnabled()
  await send.click()

  await expect(page.getByTestId('workspace-messages')).toContainText('把标题改成发送后')
  await expect(page.getByTestId('workspace-messages')).toContainText('已按你的说明更新页面。')

  await page.getByTestId('workspace-tab-preview').click()
  await expect(
    page.getByTestId('workspace-preview').contentFrame().getByRole('heading', {
      name: E2E_SEND_MARKER,
    }),
  ).toBeVisible()

  await page.getByTestId('workspace-tab-code').click()
  await expect(page.getByTestId('workspace-code')).toContainText(E2E_SEND_MARKER)
})
