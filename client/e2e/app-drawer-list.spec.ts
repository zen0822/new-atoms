import { expect, test } from '@playwright/test'

import { examProjectIdForKind } from '../lib/exam-fixtures'

test('app-drawer-list opens and navigates', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('app-topbar')).toBeVisible()
  await page.getByTestId('app-menu-button').click()
  await expect(page.getByTestId('app-drawer')).toBeVisible()
  await expect(page.getByTestId('app-drawer-list')).toContainText('创建2048游戏')

  await page.getByTestId(`app-drawer-item-${examProjectIdForKind('game2048')}`).click()
  await expect(page).toHaveURL(`/p/${examProjectIdForKind('game2048')}`)
  await expect(page.getByTestId('workspace-shell')).toBeVisible()
  await expect(page.getByTestId('app-topbar')).toBeVisible()
})
