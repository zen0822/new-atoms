import { expect, test } from '@playwright/test'

/**
 * LIVE smoke: unpreset temperature converter (anti-template).
 * Requires real API (no ATOMS_USE_*_MOCK) + Bailian. Skips without BAILIAN_API_KEY.
 */
const liveEnabled = Boolean(process.env.BAILIAN_API_KEY?.trim())

test.describe('live smoke', () => {
  test.skip(!liveEnabled, 'BAILIAN_API_KEY not set')

  test('temperature converter is not a fixed exam template', async ({ page }) => {
    test.setTimeout(180_000)
    await page.goto('/')
    await page.getByLabel('一句话描述').fill('做一个摄氏度与华氏度互转的温度换算器')
    await page.getByRole('button', { name: '提交' }).click()

    await expect(page).toHaveURL(/\/p\/[^/]+$/, { timeout: 120_000 })
    await expect(page.getByTestId('workspace-shell')).toBeVisible()
    await expect(page.getByTestId('workspace-messages')).toContainText('温度', {
      timeout: 120_000,
    })

    // Must not land on FE contract mock ids
    expect(page.url()).not.toMatch(/e2e-mock/)

    await page.getByTestId('workspace-tab-preview').click()
    const preview = page.getByTestId('workspace-preview')
    await expect(preview).toBeVisible()
    const frame = preview.contentFrame()
    await expect(frame.locator('body')).not.toHaveAttribute('data-app', 'todo', {
      timeout: 30_000,
    })
    await expect(frame.locator('body')).not.toHaveAttribute('data-app', '2048')
    await expect(frame.locator('body')).not.toHaveAttribute('data-app', 'counter')
  })
})
