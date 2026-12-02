import { expect, test } from '@playwright/test'

test('home-create-success', async ({ page }) => {
  // Contract mock: webServer sets ATOMS_USE_CREATE_MOCK=1 (not live API).
  await page.goto('/')
  await page.getByLabel('一句话描述').fill('做一个计数器')
  await page.getByRole('button', { name: '提交' }).click()
  await expect(page).toHaveURL('/p/e2e-mock-counter')
  await expect(page.getByTestId('workspace-shell')).toBeVisible()
  await expect(page.getByTestId('workspace-messages')).toContainText('做一个计数器')
  await expect(
    page.getByTestId('workspace-preview').contentFrame().getByRole('heading', { name: '计数器' }),
  ).toBeVisible()
})
