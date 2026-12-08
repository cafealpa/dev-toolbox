import { expect, test } from '@playwright/test'
import { storedDrafts } from './storage'
import { openFromTabBar } from './open-tool'

test('세 도구의 편집·결과 복사·자동 저장·복원 중 입력과 결과가 브라우저에 머문다', async ({ page, context, baseURL }) => {
  const caseInput = 'stage Privacy Canary'
  const snakeOutput = 'stage_privacy_canary'
  const urlInput = 'https://private.example/로컬 확인?sample=408'
  const urlOutput = encodeURIComponent(urlInput)
  const base64Input = '유니코드 Canary 408 🧰'
  const base64Output = Buffer.from(base64Input).toString('base64')
  const values = [caseInput, snakeOutput, urlInput, urlOutput, base64Input, base64Output]
  const markers = values.flatMap(value => [value, encodeURIComponent(value)])
  const findings: string[] = []
  let editsInProgress = false
  let initialRequests = 0

  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL })
  page.on('websocket', () => findings.push('Unexpected WebSocket'))
  page.on('console', message => {
    if (markers.some(marker => message.text().includes(marker))) findings.push('Fixture detected in console')
  })
  await page.exposeFunction('recordBlockedConnection', () => findings.push('CSP blocked a connection'))
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      if (event.effectiveDirective === 'connect-src') {
        void (window as unknown as { recordBlockedConnection: () => Promise<void> }).recordBlockedConnection()
      }
    })
  })
  await context.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = JSON.stringify(await request.allHeaders())
    const body = request.postData() ?? ''
    if (markers.some(marker => [url.href, headers, body].some(field => field.includes(marker)))) {
      findings.push('Fixture detected in request URL, headers or body')
    }
    if (url.origin !== baseURL || editsInProgress || request.method() !== 'GET') {
      findings.push(`Unexpected ${request.method()} ${request.resourceType()} request`)
      await route.abort()
      return
    }
    initialRequests++
    await route.continue()
  })

  const switchTab = (name: string) => page.getByRole('tab', { name, exact: true }).click()
  const source = page.getByLabel('Source input', { exact: true })
  const copyOutput = page.getByRole('button', { name: 'Copy output', exact: true })
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  await page.goto('/')
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /connect-src 'none'/)
  // 먼저 각 도구의 지연 번들을 불러오면 이후 요청을 빠짐없이 검출할 수 있다.
  await openFromTabBar(page, 'URL Encoder / Decoder')
  await expect(page.getByLabel('Encoding type')).toHaveValue('component')
  await openFromTabBar(page, 'Base64 Encoder / Decoder')
  await expect(page.getByLabel('Encoding type')).toHaveValue('standard')
  await switchTab('Case Converter')
  await expect(page.getByRole('textbox', { name: 'Result output' })).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(initialRequests).toBeGreaterThan(0)

  editsInProgress = true
  await source.fill(caseInput)
  await expect(page.getByRole('textbox', { name: 'Result output' })).toHaveText(snakeOutput)
  await page.getByRole('button', { name: 'Copy result', exact: true }).click()
  await expect.poll(clipboard).toBe(snakeOutput)
  await switchTab('URL Encoder / Decoder')
  await source.fill(urlInput)
  await expect(page.getByTestId('encoding-result')).toHaveText(urlOutput)
  await copyOutput.click()
  await expect.poll(clipboard).toBe(urlOutput)
  await switchTab('Base64 Encoder / Decoder')
  await source.fill(base64Input)
  await expect(page.getByTestId('encoding-result')).toHaveText(base64Output)
  await copyOutput.click()
  await expect.poll(clipboard).toBe(base64Output)
  for (const input of [caseInput, urlInput, base64Input]) {
    await expect.poll(() => storedDrafts(page)).toContain(input)
  }
  const drafts = await storedDrafts(page)
  const settings = await page.evaluate(() => JSON.stringify(localStorage))
  for (const value of values) expect(settings).not.toContain(value)
  for (const result of [snakeOutput, urlOutput, base64Output]) expect(drafts).not.toContain(result)
  expect(findings).toEqual([])

  editsInProgress = false
  await page.reload()
  await expect(page.getByTestId('encoding-result')).toHaveText(base64Output)
  await switchTab('Case Converter')
  await expect(page.getByRole('textbox', { name: 'Result output' })).toHaveText(snakeOutput)
  await switchTab('URL Encoder / Decoder')
  await expect(page.getByTestId('encoding-result')).toHaveText(urlOutput)
  await page.waitForLoadState('networkidle')
  expect(findings).toEqual([])
})
