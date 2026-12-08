import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { storedDrafts } from './storage'
import { openFromTabBar } from './open-tool'

const caseName = 'Case Converter'
const urlName = 'URL Encoder / Decoder'
const base64Name = 'Base64 Encoder / Decoder'

const source = (page: Page) => page.getByLabel('Source input', { exact: true })
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true })
const explorer = (page: Page) => page.getByRole('complementary', { name: 'Tool explorer' })

test('처음부터 펼쳐진 탐색 패널에서 카테고리별 도구를 탭으로 연다', async ({ page }) => {
  await page.goto('/')
  const panel = explorer(page)
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('button', { name: 'Text', exact: true })).toHaveAttribute('aria-expanded', 'true')
  const data = panel.getByRole('button', { name: 'Data', exact: true })
  const json = panel.getByRole('button', { name: 'JSON Formatter', exact: true })
  await expect(data).toHaveAttribute('aria-expanded', 'false')
  await expect(json).toBeHidden()
  await data.click()
  await expect(json).toBeVisible()
  await data.click()
  await expect(json).toBeHidden()
  await panel.getByRole('textbox', { name: 'Filter tools' }).fill('JSON Formatter')
  await expect(json).toBeVisible()
  await panel.getByRole('button', { name: 'Clear filter' }).click()
  await expect(json).toBeHidden()
  await data.click()
  await json.click()
  await expect(tab(page, 'JSON Formatter')).toHaveAttribute('aria-selected', 'true')
  await tab(page, caseName).click()
  await json.click()
  await expect(page.getByRole('tablist', { name: 'Open tools' }).getByRole('tab')).toHaveText([caseName, 'JSON Formatter'])
  await expect(tab(page, 'JSON Formatter')).toHaveAttribute('aria-selected', 'true')
  await expect(panel).toBeVisible()
})

test('이전 작업공간의 탭과 설정을 유지하면서 탐색 패널을 펼친다', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('dev-toolbox:workspace:v1', JSON.stringify({
      tabs: ['case-converter', 'base64'], active: 'base64', favorites: ['base64'],
      sidebarCollapsed: true, sidebarWidth: 284, theme: 'dark',
    }))
  })
  await page.goto('/')
  await expect(explorer(page)).toBeVisible()
  await expect(page.getByRole('separator', { name: 'Resize sidebar' })).toHaveAttribute('aria-valuenow', '284')
  await expect(page.getByRole('tablist', { name: 'Open tools' }).getByRole('tab')).toHaveText([caseName, base64Name])
  await expect(tab(page, base64Name)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('button', { name: 'Remove from favorites', exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('열린 도구는 작업 탭 한 줄에서 전환하고 다시 열어도 중복되지 않는다', async ({ page }) => {
  await page.goto('/')
  await openFromTabBar(page, urlName)
  await openFromTabBar(page, base64Name)
  await openFromTabBar(page, urlName)

  const tabs = page.getByRole('tablist', { name: 'Open tools' })
  await expect(tabs.getByRole('tab')).toHaveText([caseName, urlName, base64Name])
  await expect(tab(page, urlName)).toHaveAttribute('aria-selected', 'true')
  const header = page.getByRole('banner')
  await expect(header.getByRole('button', { name: 'Search tools', exact: true })).toBeVisible()
  for (const name of [caseName, urlName, base64Name]) {
    await expect(header.getByRole('button', { name, exact: true })).toHaveCount(0)
  }
  await tab(page, caseName).click()
  await expect(tab(page, caseName)).toHaveAttribute('aria-selected', 'true')
})

test('여러 줄의 케이스 변환 결과를 빈 줄과 함께 표시하고 복사한다', async ({ page, context, baseURL }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL })
  await page.goto('/')
  const editor = source(page)
  await editor.fill('getUserId')
  await editor.press('End')
  await editor.press('Enter')
  await editor.press('Enter')
  await page.keyboard.insertText('listHTTPHeaders')
  const expected = 'get_user_id\n\nlist_http_headers'
  const result = page.getByRole('textbox', { name: 'Result output' })
  await expect(result.locator('.cm-line')).toHaveText(expected.split('\n'))
  await expect(result).toHaveAttribute('aria-readonly', 'true')
  const left = await editor.locator('..').boundingBox()
  const right = await result.locator('..').boundingBox()
  expect(right!.x).toBeGreaterThan(left!.x)
  expect(right!.y).toBeCloseTo(left!.y, 0)
  expect(right!.height).toBeCloseTo(left!.height, 0)
  await page.getByRole('button', { name: 'Copy result', exact: true }).click()
  await expect.poll(() => page.evaluate(async () => (await navigator.clipboard.readText()).replace(/\r\n/g, '\n'))).toBe(expected)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`현재 줄의 선택 영역이 실제 화면에 표시된다 (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/')
    const editor = source(page)
    await editor.fill('selected text on the active line')
    await editor.press('End')
    await editor.press('Shift+Home')
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe('selected text on the active line')
    const marker = page.locator('.cm-selectionBackground').first()
    await expect(marker).toBeVisible()
    const box = (await marker.boundingBox())!
    // Sample inside the selection, away from glyphs and the caret.
    const clip = { x: Math.ceil(box.x + box.width / 2), y: Math.ceil(box.y + 1), width: 2, height: 2 }
    const selected = await page.screenshot({ clip })
    await editor.press('ArrowRight')
    await expect(marker).toHaveCount(0)
    expect(await page.screenshot({ clip })).not.toEqual(selected)
  })
}

test('탭 전환·닫기·다시 열기와 새로고침 후 입력 및 모드 복원', async ({ page }) => {
  await page.goto('/')
  await expect(tab(page, caseName)).toHaveAttribute('aria-selected', 'true')
  await source(page).fill('profile http request')
  await page.getByRole('button', { name: 'CONSTANT_CASE', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Result output' })).toHaveText('PROFILE_HTTP_REQUEST')

  await openFromTabBar(page, urlName)
  await source(page).fill('https://example.test/개발?q=a b')
  await page.getByLabel('Encoding type').selectOption('uri')
  const encoded = encodeURI('https://example.test/개발?q=a b')
  await expect(page.getByTestId('encoding-result')).toHaveText(encoded)
  await page.getByRole('button', { name: 'Swap input and output' }).click()
  await expect(page.getByRole('button', { name: 'Decode', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('encoding-result')).toHaveText('https://example.test/개발?q=a b')

  await tab(page, caseName).click()
  await expect(page.getByRole('textbox', { name: 'Result output' })).toHaveText('PROFILE_HTTP_REQUEST')
  await page.getByRole('button', { name: 'Close Case Converter', exact: true }).click()
  await expect(tab(page, caseName)).toHaveCount(0)
  await openFromTabBar(page, caseName)
  await expect(page.getByRole('textbox', { name: 'Result output' })).toHaveText('PROFILE_HTTP_REQUEST')
  await tab(page, urlName).click()
  await page.reload()
  await expect(tab(page, urlName)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByTestId('encoding-result')).toHaveText('https://example.test/개발?q=a b')
  await expect(page.getByLabel('Encoding type')).toHaveValue('uri')
  await expect(tab(page, caseName)).toHaveCount(1)
  await tab(page, caseName).click()
  await expect(page.getByRole('button', { name: 'CONSTANT_CASE', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('명령 팔레트 키보드 검색, 즐겨찾기와 최근 사용 도구', async ({ page }) => {
  await page.goto('/')
  const modifier = await page.evaluate(() => /Mac|iPhone|iPad/.test(navigator.platform) ? 'Meta' : 'Control')
  await page.keyboard.press(`${modifier}+k`)
  const dialog = page.getByRole('dialog')
  const query = dialog.getByRole('combobox', { name: 'Search tools' })
  await query.fill('encoding')
  await query.press('ArrowDown')
  await query.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(tab(page, base64Name)).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('button', { name: 'Add to favorites', exact: true }).click()
  await page.getByRole('navigation', { name: 'Activity bar' }).getByRole('button', { name: 'Favorites', exact: true }).click()
  await expect(page.getByRole('complementary').getByRole('button', { name: base64Name, exact: true })).toBeVisible()
  await expect(page.getByRole('complementary').getByRole('button', { name: urlName, exact: true })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Remove from favorites', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Recent tools', exact: true }).click()
  await expect(page.getByRole('complementary').getByRole('button', { name: base64Name, exact: true })).toBeVisible()
})

test('시스템 테마 반영 및 직접 선택한 테마 복원', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Settings', exact: true }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'Dark', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('Base64URL 유니코드 왕복 및 잘못된 URL·Base64 입력 복구', async ({ page }) => {
  await page.goto('/')
  await openFromTabBar(page, base64Name)
  await page.getByLabel('Encoding type').selectOption('url')
  const input = '브라우저 🧰'
  const encoded = Buffer.from(input).toString('base64url')
  await source(page).fill(input)
  await expect(page.getByTestId('encoding-result')).toHaveText(encoded)
  await page.getByRole('button', { name: 'Swap input and output' }).click()
  await expect(page.getByTestId('encoding-result')).toHaveText(input)
  await source(page).fill('!invalid**')
  await expect(page.getByRole('alert')).toBeVisible()
  await source(page).fill(encoded)
  await expect(page.getByTestId('encoding-result')).toHaveText(input)
  await expect(page.getByRole('alert')).toHaveCount(0)

  await openFromTabBar(page, urlName)
  await page.getByRole('button', { name: 'Decode', exact: true }).click()
  await source(page).fill('%ZZ')
  await expect(page.getByRole('alert')).toBeVisible()
  await source(page).fill('%ED%95%9C%EA%B8%80')
  await expect(page.getByTestId('encoding-result')).toHaveText('한글')
})

test('사이드바 드래그·접힘과 키보드로 조절한 작업 영역 복원', async ({ page }) => {
  await page.goto('/')
  await expect(explorer(page)).toBeVisible()
  const resize = page.getByRole('separator', { name: 'Resize sidebar' })
  const initialWidth = Number(await resize.getAttribute('aria-valuenow'))
  const bounds = await resize.boundingBox()
  if (!bounds) throw new Error('Sidebar splitter is not visible')
  const startX = bounds.x + bounds.width / 2
  const startY = bounds.y + bounds.height / 2
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX + 65, startY, { steps: 5 })
  await page.mouse.up()
  const resizedWidth = Number(await resize.getAttribute('aria-valuenow'))
  expect(resizedWidth).toBeGreaterThan(initialWidth + 30)
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await page.reload()
  await expect(resize).toBeHidden()
  await page.getByRole('button', { name: 'Open sidebar' }).click()
  await expect(resize).toHaveAttribute('aria-valuenow', String(resizedWidth))

  const splitter = page.getByLabel('Resize editors')
  const results = page.getByRole('region', { name: 'Result editor' })
  const height = () => results.evaluate(element => element.getBoundingClientRect().height)
  await expect(results).toBeVisible()
  const initialHeight = await height()
  await splitter.press('ArrowDown')
  await expect.poll(height).toBeGreaterThan(initialHeight + 5)
  const resizedHeight = await height()
  await expect(page.getByText('Saved locally', { exact: true })).toBeVisible()
  await page.reload()
  await expect.poll(height).toBeCloseTo(resizedHeight, 0)
})

test('도구별 자동 저장 해제·복구 및 개별·전체 초기화', async ({ page }) => {
  await page.goto('/')
  const openSettings = () => page.getByRole('button', { name: 'Settings', exact: true }).first().click()
  const settings = page.getByRole('dialog')
  const autosave = settings.getByRole('switch', { name: 'Auto-save Case Converter' })
  const result = page.getByRole('textbox', { name: 'Result output' })
  await source(page).fill('persist until disabled')
  await expect(result).toHaveText('persist_until_disabled')
  await expect(page.getByText('Saved locally', { exact: true })).toBeVisible()
  await openSettings()
  await autosave.click()
  await expect(autosave).not.toBeChecked()
  await page.keyboard.press('Escape')
  await expect(result).toHaveText('persist_until_disabled')
  await expect(page.getByText('Auto-save off', { exact: true })).toBeVisible()
  await expect.poll(() => storedDrafts(page)).not.toContain('persist until disabled')
  await source(page).fill('session only')
  await page.reload()
  await expect(result).toHaveText('get_user_profile_data')
  await expect(page.getByText('Auto-save off', { exact: true })).toBeVisible()
  await openSettings()
  await autosave.click()
  await expect(autosave).toBeChecked()
  await page.keyboard.press('Escape')
  await source(page).fill('delete only this input')

  await openFromTabBar(page, base64Name)
  await source(page).fill('retained second tool')
  const secondOutput = Buffer.from('retained second tool').toString('base64')
  await expect(page.getByTestId('encoding-result')).toHaveText(secondOutput)
  await expect(page.getByText('Saved locally', { exact: true })).toBeVisible()
  await tab(page, caseName).click()
  await openSettings()
  await settings.getByRole('button', { name: 'Reset Case Converter data', exact: true }).click()
  await settings.getByRole('button', { name: 'Confirm reset', exact: true }).click()
  await expect(settings.getByRole('button', { name: 'Confirm reset', exact: true })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(result).toHaveText('get_user_profile_data')
  await tab(page, base64Name).click()
  await expect(page.getByTestId('encoding-result')).toHaveText(secondOutput)
  await page.getByRole('button', { name: 'Add to favorites', exact: true }).click()
  await openSettings()
  await settings.getByRole('button', { name: 'Reset workspace', exact: true }).click()
  await settings.getByRole('button', { name: 'Confirm reset', exact: true }).click()
  await expect.poll(() => storedDrafts(page)).toBe('[]')
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(tab(page, base64Name)).toHaveCount(0)
  await expect(result).toHaveText('get_user_profile_data')
  await openFromTabBar(page, base64Name)
  await expect(page.getByTestId('encoding-result')).not.toHaveText(secondOutput)
  await expect(page.getByRole('button', { name: 'Add to favorites', exact: true })).toBeVisible()
})

test('브라우저 종료·재실행 후 같은 프로필에서 작업 복원', async ({ playwright, baseURL }, testInfo) => {
  const profile = await mkdtemp(join(tmpdir(), 'dev-toolbox-e2e-'))
  const launch = () => playwright.chromium.launchPersistentContext(profile, {
    ...testInfo.project.use.launchOptions,
    baseURL,
    headless: true,
  })
  try {
    const first = await launch()
    try {
      const page = await first.newPage()
      await page.goto('/')
      await openFromTabBar(page, urlName)
      await source(page).fill('새 세션에서 복원')
      await expect(page.getByTestId('encoding-result')).toHaveText(encodeURIComponent('새 세션에서 복원'))
      await expect(page.getByText('Saved locally', { exact: true })).toBeVisible()
    } finally {
      await first.close()
    }

    const next = await launch()
    try {
      const page = await next.newPage()
      await page.goto('/')
      await expect(tab(page, urlName)).toHaveAttribute('aria-selected', 'true')
      await expect(page.getByTestId('encoding-result')).toHaveText(encodeURIComponent('새 세션에서 복원'))
    } finally {
      await next.close()
    }
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 3 })
  }
})

test('탭을 바꿔도 편집 선택과 실행 취소 기록을 유지하고 초기화 시 지운다', async ({ page }) => {
  await page.goto('/')
  const editor = source(page)
  const result = page.getByRole('textbox', { name: 'Result output' })
  const modifier = await page.evaluate(() => /Mac|iPhone|iPad/.test(navigator.platform) ? 'Meta' : 'Control')
  const selection = () => page.evaluate(() => window.getSelection()?.toString())
  await editor.fill('retainedSelectionValue')
  await expect(result).toHaveText('retained_selection_value')
  await editor.press('End')
  for (let i = 0; i < 5; i++) await editor.press('Shift+ArrowLeft')
  await expect.poll(selection).toBe('Value')
  await openFromTabBar(page, urlName)
  await expect(page.getByLabel('Encoding type')).toHaveValue('component')
  await tab(page, caseName).click()
  await editor.focus()
  await expect.poll(selection).toBe('Value')
  await editor.press(`${modifier}+z`)
  await expect(result).toHaveText('get_user_profile_data')

  await editor.fill('eraseThisDraft')
  await expect(result).toHaveText('erase_this_draft')
  await page.getByRole('button', { name: 'Settings', exact: true }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Reset Case Converter data' }).click()
  await dialog.getByRole('button', { name: 'Confirm reset' }).click()
  await expect(dialog.getByRole('button', { name: 'Confirm reset' })).toBeHidden()
  await page.keyboard.press('Escape')
  await editor.press(`${modifier}+z`)
  await expect(result).toHaveText('get_user_profile_data')
})

test('좁은 화면에서는 도구를 선택하면 탐색 패널을 닫고 결과를 입력 아래에 표시한다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const panel = explorer(page)
  await expect(panel).toBeVisible()
  await panel.getByRole('button', { name: /^Encoding\b/ }).click()
  await panel.getByRole('button', { name: base64Name, exact: true }).click()
  await expect(panel).toBeHidden()
  await expect(tab(page, base64Name)).toHaveAttribute('aria-selected', 'true')
  await tab(page, caseName).click()
  await page.getByRole('combobox', { name: 'Output format' }).selectOption('pascal')
  const result = page.getByRole('textbox', { name: 'Result output' })
  await expect(result).toHaveText('GetUserProfileData')
  const inputBox = (await source(page).boundingBox())!
  const outputBox = (await result.boundingBox())!
  expect(outputBox.y).toBeGreaterThan(inputBox.y + inputBox.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.reload()
  await expect(panel).toBeVisible()
})
