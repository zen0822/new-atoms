import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'

test('home-create-success', async ({ page }) => {
  // Contract mock: webServer sets ATOMS_USE_CREATE_MOCK=1 (not live API).
  await page.goto('/')
  await page.getByLabel('一句话描述').fill('做一个计数器')
  await page.getByRole('button', { name: '提交' }).click()
  await expect(page).toHaveURL(`/p/${E2E_MOCK_PROJECT_ID}`)
  await expect(page.getByText(`项目 ${E2E_MOCK_PROJECT_ID}`)).toBeVisible()
})
