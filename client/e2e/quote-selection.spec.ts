import { expect, test } from '@playwright/test'

import { E2E_MOCK_PROJECT_ID } from '../lib/create-mock'

test('quote-selection', async ({ page }) => {
  await page.goto(`/p/${E2E_MOCK_PROJECT_ID}`)
  await expect(page.getByTestId('workspace-shell')).toBeVisible()

  const assistant = page.getByTestId('message-e2e-msg-assistant')
  await expect(assistant).toBeVisible()

  await assistant.evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el.querySelector('[class*="bubbleBody"]') ?? el)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  })
  await page.getByTestId('workspace-messages').dispatchEvent('mouseup')
  await expect(page.getByTestId('quote-ask-button')).toBeVisible()

  await page.evaluate(() => {
    const user = document.querySelector('[data-testid="message-e2e-msg-user"]')
    const assistantNode = document.querySelector('[data-testid="message-e2e-msg-assistant"]')
    if (!user || !assistantNode) {
      throw new Error('messages missing')
    }
    const range = document.createRange()
    range.setStart(user, 0)
    range.setEnd(assistantNode, assistantNode.childNodes.length)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  })
  await page.getByTestId('workspace-messages').dispatchEvent('mouseup')
  await expect(page.getByTestId('quote-ask-button')).toHaveCount(0)
})
