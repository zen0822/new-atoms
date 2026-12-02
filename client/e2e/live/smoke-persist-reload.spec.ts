import { expect, test } from '@playwright/test'

const liveEnabled = Boolean(process.env.BAILIAN_API_KEY?.trim())

test.describe('live persist', () => {
  test.skip(!liveEnabled, 'BAILIAN_API_KEY not set')

  test('project survives full page reload', async ({ page }) => {
    test.setTimeout(180_000)
    await page.goto('/')
    await page.getByLabel('一句话描述').fill('做一个简单的计数器页面')
    await page.getByRole('button', { name: '提交' }).click()
    await expect(page).toHaveURL(/\/p\/[^/]+$/, { timeout: 120_000 })
    const url = page.url()
    await expect(page.getByTestId('workspace-messages')).not.toHaveText('', {
      timeout: 120_000,
    })

    await page.goto(url)
    await expect(page.getByTestId('workspace-shell')).toBeVisible()
    await expect(page.getByTestId('workspace-messages')).not.toHaveText('')
    await expect(page.getByTestId('workspace-code').or(page.getByTestId('workspace-preview'))).toBeVisible()
  })
})
