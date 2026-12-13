import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('first visit shows the demo month', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'SapaGuard' })).toBeVisible()
  await expect(page.getByText('Bolt to Yaba', { exact: true })).toBeVisible()
  await expect(page.getByTestId('risk-level')).toContainText('Sapa Risk Level')
  await expect(page.getByRole('img', { name: /Spending by category/ })).toBeVisible()
})

test('a logged transaction survives a reload (IndexedDB)', async ({ page }) => {
  await page.getByRole('button', { name: '+ Add transaction' }).click()
  const dialog = page.getByRole('dialog', { name: 'Log a transaction' })
  await dialog.getByLabel('Amount (₦)').fill('1500')
  await dialog.getByLabel('What was it for?').fill('Suya at Ikeja')
  await dialog.getByRole('button', { name: 'Add transaction' }).click()

  await expect(page.getByText('Suya at Ikeja', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Suya at Ikeja', { exact: true })).toBeVisible()
})

test('the dialog is keyboard friendly', async ({ page }) => {
  await page.getByRole('button', { name: '+ Add transaction' }).click()
  const dialog = page.getByRole('dialog', { name: 'Log a transaction' })
  await expect(dialog.getByLabel('Amount (₦)')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('theme choice is remembered', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await page.reload()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()
})

test('nothing is wider than the screen', async ({ page }) => {
  await expect(page.getByText('Bolt to Yaba', { exact: true })).toBeVisible()
  // Compare with the device's real width: on phones the browser widens its
  // layout viewport to fit oversized content, so window.innerWidth would lie.
  const deviceWidth = page.viewportSize()?.width ?? 0
  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(pageWidth).toBeLessThanOrEqual(deviceWidth)
})
