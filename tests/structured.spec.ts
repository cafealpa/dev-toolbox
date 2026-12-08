import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

async function output(page: Page) {
  const result = page.getByTestId('utility-result')
  const lines = result.locator('.cm-line')
  if (await lines.count()) return (await lines.allTextContents()).join('\n')
  return result.textContent()
}

test('XML formatting preserves mixed text and recovers after malformed XML', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Search tools', exact: true }).click()
  await page.locator('#command-xml-formatter').click()
  const input = page.getByLabel('Source input', { exact: true })
  const format = page.getByRole('button', { name: 'Format XML', exact: true })
  await input.fill('<root><broken></root>')
  await format.click()
  await expect(page.getByRole('alert')).toContainText('Invalid XML')
  await input.fill('<root><p>  한글\n  <b>text</b>  tail </p></root>')
  await format.click()
  await expect.poll(() => output(page)).toBe('<root>\n  <p>  한글\n  <b>text</b>  tail </p>\n</root>')
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('CSV conversion preserves quoted multiline fields in both directions', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Search tools', exact: true }).click()
  await page.locator('#command-csv-converter').click()
  const input = page.getByLabel('Source input', { exact: true })
  const convert = page.getByRole('button', { name: 'Convert', exact: true })
  const csv = 'id,name\n01,"가,\n나"'
  const json = JSON.stringify([{ id: '01', name: '가,\n나' }], null, 2)
  await input.fill(csv)
  await convert.click()
  await expect.poll(() => output(page)).toBe(json)
  await page.getByLabel('Direction', { exact: true }).selectOption('JSON to CSV')
  await input.fill(json)
  await convert.click()
  await expect.poll(async () => (await output(page))?.replace(/\r\n/g, '\n')).toBe(csv)
})
