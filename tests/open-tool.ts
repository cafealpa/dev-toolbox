import { expect, type Page } from '@playwright/test'

export async function openFromTabBar(page: Page, name: string) {
  await page.getByRole('button', { name: 'Open another tool', exact: true }).click()
  const query = page.getByRole('combobox', { name: 'Search tools', exact: true })
  await query.fill(name)
  await query.press('Enter')
  await expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true')
}
