import { expect, test } from '@playwright/test'

test('home-create-fail', async ({ page }) => {
  await page.route('**/project.create**', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          error: {
            json: {
              message: 'CREATE_FAILED',
              code: -32603,
              data: { code: 'INTERNAL_SERVER_ERROR', httpStatus: 500 },
            },
          },
        },
      ]),
    })
  })

  await page.goto('/')
  await page.getByLabel('一句话描述').fill('做一个计数器')
  await page.getByRole('button', { name: '提交' }).click()

  await expect(page.getByTestId('home-error')).toBeVisible()
  await expect(page).toHaveURL('/')
  await expect(page.getByText(/项目 /)).toHaveCount(0)
})
