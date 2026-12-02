import { expect, test } from '@playwright/test'

test('home-quick-2048 creates game workspace', async ({ page }) => {
  await page.goto('/')

  await page.getByTestId('home-quick-2048').click()

  await expect(page).toHaveURL(/\/p\/e2e-mock-2048$/)
  await expect(page.getByTestId('workspace-shell')).toBeVisible()
  await expect(page.getByTestId('workspace-messages')).toContainText('创建2048游戏')
  await expect(page.getByTestId('workspace-messages')).toContainText('2048')

  await page.getByTestId('workspace-tab-preview').click()
  const preview = page.getByTestId('workspace-preview')
  await expect(preview).toBeVisible()
  await expect(preview.contentFrame().getByRole('heading', { name: '2048' })).toBeVisible()

  await page.getByTestId('workspace-tab-code').click()
  await expect(page.getByTestId('workspace-file-index.html')).toBeVisible()
  await expect(page.getByTestId('workspace-file-styles.css')).toBeVisible()
  await expect(page.getByTestId('workspace-file-app.js')).toBeVisible()
  await expect(page.getByTestId('workspace-code')).toContainText('data-app="2048"')
})

test('home fill 创建2048游戏 hits same path', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('一句话描述').fill('创建2048游戏')
  await page.getByRole('button', { name: '提交' }).click()

  await expect(page).toHaveURL(/\/p\/e2e-mock-2048$/)
  await expect(
    page.getByTestId('workspace-preview').contentFrame().getByRole('heading', { name: '2048' }),
  ).toBeVisible()
})
