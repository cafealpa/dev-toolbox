import { test, expect } from '@playwright/test'

const groups: Record<string, Record<string, RegExp>> = {
  '텍스트와 인코딩': {
    'text-diff': /Original/, 'regex-tester': /matches/, 'line-sort': /item1/,
    'deduplicate-lines': /banana/, 'text-statistics': /utf8Bytes/,
    'html-entity': /&lt;|&#/, 'unicode-escape': /\\u|U\+/i,
    'hex-encoding': /48/, 'string-escape': /\\n/
  },
  '데이터와 코드': {
    'json-formatter': /Dev Toolbox/, 'json-minifier': /Dev Toolbox/, 'json-validator': /valid/i,
    'xml-formatter': /project/, 'yaml-converter': /Dev Toolbox/, 'csv-converter': /TypeScript/,
    'sql-formatter': /SELECT/, 'cron-parser': /\d{4}-\d{2}/,
    'json-to-java': /class |record /, 'json-to-typescript': /interface /, 'json-to-sql': /INSERT INTO/
  },
  '보안과 생성기': {
    'hash-generator': /2cf24dba/i, hmac: /[a-f0-9]{64}/, 'jwt-decoder': /demo/,
    'text-encryption': /^DT1\./, 'uuid-generator': /^[a-f\d-]{36}$/, 'ulid-generator': /^[0-9A-Z]{26}$/,
    'password-generator': /^.{20}$/, 'random-string': /^[a-z\d]{20}$/i
  },
  '날짜 숫자 색상': {
    'unix-timestamp': /2024-01-01/, 'date-calculator': /2024-02-29/,
    'timezone-converter': /America\/New_York/, 'base-converter': /255/, 'color-converter': /hsl/
  }
}

for (const [category, cases] of Object.entries(groups)) {
  test(category + ' 도구가 검색에서 열리고 브라우저 안에서 결과를 생성한다', async ({ page, baseURL }) => {
    const violations: string[] = []
    const secret = 'local-test-secret-47231'
    page.on('request', req => {
      const url = new URL(req.url())
      if (url.origin !== baseURL || req.method() !== 'GET' || url.search || url.href.includes(secret) || req.postData() ||
          JSON.stringify(req.headers()).includes(secret)) violations.push(req.resourceType())
    })
    page.on('websocket', () => violations.push('websocket'))
    page.on('pageerror', error => violations.push(error.name))
    await page.goto('/')
    for (const [id, expected] of Object.entries(cases)) {
      await test.step(id, async () => {
        await page.getByRole('button', { name: 'Search tools', exact: true }).click()
        await page.locator('#command-' + id).click()
        const form = page.locator('.utility-form')
        if (id === 'hmac' || id === 'text-encryption') await form.locator('input[type=password]').fill(secret)
        await form.locator('button[type=submit]').click()
        await expect(page.getByTestId('utility-result')).toContainText(expected)
        await expect(page.getByRole('alert')).toHaveCount(0)
      })
    }
    expect(violations).toEqual([])
  })
}
