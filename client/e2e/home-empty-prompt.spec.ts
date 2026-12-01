import { expect, test } from '@playwright/test'

test('home-empty-prompt', async ({ page }) => {
  await page.goto('/')

  const submit = page.getByRole('button', { name: '提交' })
  await expect(submit).toBeDisabled()

  await page.getByLabel('一句话描述').fill('   ')
  await expect(submit).toBeDisabled()
  await expect(page).toHaveURL('/')
})
