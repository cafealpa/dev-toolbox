import { expect, test, type Page } from '@playwright/test'
import { storedDrafts } from './storage'

async function openTool(page: Page, name: string) {
  await page.keyboard.press('ControlOrMeta+k')
  const search = page.getByRole('combobox', { name: 'Search tools' })
  await search.fill(name)
  await search.press('Enter')
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
}

test('프로덕션 CSP에서 정규식 Worker가 그룹과 오프셋을 반환한다', async ({ page }) => {
  await page.goto('/')
  await openTool(page, 'Regex Tester')
  await page.getByRole('textbox', { name: 'Source input' }).fill('💻item2 item14')
  await page.getByLabel('Pattern', { exact: true }).fill('item(\\d+)')
  await page.getByRole('button', { name: 'Test pattern' }).click()
  const output = page.getByTestId('utility-result')
  await expect(output).toContainText('item14')
  const result = JSON.parse((await output.textContent())!)
  expect(result.matches).toEqual([
    { offset: 2, match: 'item2', captures: ['2'] },
    { offset: 8, match: 'item14', captures: ['14'] },
  ])
})

test('암복호화 왕복 후 평문과 암호문, 암구문을 브라우저 저장소에 쓰지 않는다', async ({ page }) => {
  const message = '암호화 테스트 🧰 17'
  const passphrase = 'workspace passphrase 987'
  await page.goto('/')
  await openTool(page, 'Encrypt / Decrypt')
  const source = page.getByRole('textbox', { name: 'Source input' })
  await source.fill(message)
  await page.getByLabel('Passphrase', { exact: true }).fill(passphrase)
  const execute = page.getByRole('button', { name: 'Run', exact: true })
  await execute.click()
  const output = page.getByTestId('utility-result')
  await expect(output).toHaveText(/^DT1\./)
  const encrypted = (await output.textContent())!
  await page.getByLabel('Operation', { exact: true }).selectOption('Decrypt')
  await source.fill(encrypted)
  await execute.click()
  await expect(output).toHaveText(message)
  await page.reload()
  await expect(source.locator('.cm-placeholder')).toBeVisible()
  await expect(source).not.toContainText(encrypted)
  await expect(page.getByLabel('Passphrase', { exact: true })).toHaveValue('')
  const persisted = (await storedDrafts(page)) + (await page.evaluate(() => JSON.stringify(localStorage)))
  for (const item of [message, passphrase, encrypted]) expect(persisted).not.toContain(item)
})
