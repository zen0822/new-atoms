import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'

test('quote-send', async ({ page }) => {
  let sendBody = ''

  await page.route('**/message.send**', async (route) => {
    sendBody = route.request().postData() ?? ''
    await route.continue()
  })

  await page.goto(`/p/${E2E_MOCK_PROJECT_ID}`)
  const assistant = page.getByTestId('message-e2e-msg-assistant')
  await assistant.evaluate((el) => {
    const body = el.querySelector('[class*="bubbleBody"]') ?? el
    const range = document.createRange()
    range.selectNodeContents(body)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  })
  await page.getByTestId('workspace-messages').dispatchEvent('mouseup')
  await page.getByTestId('quote-ask-button').click()

  const bar = page.getByTestId('composer-quote-bar')
  await expect(bar).toBeVisible()
  await expect(bar).toContainText('已生成一个简单页面')

  await page.getByTestId('composer-quote-clear').click()
  await expect(page.getByTestId('composer-quote-bar')).toHaveCount(0)

  await assistant.evaluate((el) => {
    const body = el.querySelector('[class*="bubbleBody"]') ?? el
    const range = document.createRange()
    range.selectNodeContents(body)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  })
  await page.getByTestId('workspace-messages').dispatchEvent('mouseup')
  await page.getByTestId('quote-ask-button').click()
  await expect(page.getByTestId('composer-quote-bar')).toBeVisible()

  await page.getByTestId('workspace-composer-input').fill('把这段改短')
  await page.getByTestId('workspace-send').click()

  await expect(page.getByTestId('message-quote')).toContainText('已生成一个简单页面')
  await expect(page.getByTestId('workspace-messages')).toContainText('把这段改短')

  const parsed = JSON.parse(sendBody) as Record<string, { quote?: { messageId: string; text: string } }>
  const quote = parsed['0']?.quote
  expect(quote?.messageId).toBe('e2e-msg-assistant')
  expect(quote?.text).toContain('已生成一个简单页面')
})
