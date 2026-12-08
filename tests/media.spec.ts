import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

async function openTool(page: Page, id: string) {
  await page.getByRole('button', { name: 'Search tools', exact: true }).click()
  await page.locator('#command-' + id).click()
}

test('파일을 로컬에서 해시·바이트 비교하고 EXIF를 읽는다', async ({ page }) => {
  await page.goto('/')
  const sample = { name: 'private-file.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') }
  await openTool(page, 'file-checksum')
  await page.getByLabel('Source file', { exact: true }).setInputFiles(sample)
  await page.getByRole('button', { name: 'Compute checksum' }).click()
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  await openTool(page, 'file-compare')
  await page.getByLabel('First file', { exact: true }).setInputFiles(sample)
  await page.getByLabel('Second file', { exact: true }).setInputFiles({ ...sample, buffer: Buffer.from('axc') })
  await page.getByRole('button', { name: 'Compare files' }).click()
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('byte offset 1')
  await openTool(page, 'exif-viewer')
  await page.getByLabel('Source image', { exact: true }).setInputFiles({
    name: 'local-camera.tif', mimeType: 'image/tiff',
    buffer: Buffer.from([73,73,42,0,8,0,0,0,1,0,15,1,2,0,7,0,0,0,26,0,0,0,0,0,0,0,68,69,86,66,79,88,0]),
  })
  await page.getByRole('button', { name: 'Read metadata' }).click()
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('DEVBOX')
  await openTool(page, 'file-checksum')
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('ba7816bf')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Compute checksum' })).toBeDisabled()
})

test('이미지 리사이즈·압축·변환과 QR PNG 다운로드를 확인한다', async ({ page }) => {
  await page.goto('/')
  const encoded = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 16
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#5264ab'
    ctx.fillRect(0, 0, 32, 16)
    return canvas.toDataURL('image/png').split(',')[1]
  })
  const image = { name: 'sample.png', mimeType: 'image/png', buffer: Buffer.from(encoded, 'base64') }
  await openTool(page, 'image-resize')
  await page.getByLabel('Source image', { exact: true }).setInputFiles(image)
  await page.getByLabel('Maximum width (px)', { exact: true }).fill('16')
  await page.getByLabel('Maximum height (px)', { exact: true }).fill('8')
  await page.getByRole('button', { name: 'Resize image', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('16 × 8 px')
  const png = page.getByRole('link', { name: 'Download sample.png' })
  const [download] = await Promise.all([page.waitForEvent('download'), png.click()])
  const bytes = await readFile((await download.path())!)
  expect(bytes.readUInt32BE(16)).toBe(16)
  expect(bytes.readUInt32BE(20)).toBe(8)
  await openTool(page, 'image-compress')
  await page.getByLabel('Source image', { exact: true }).setInputFiles(image)
  await page.getByRole('button', { name: 'Compress image', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Result' })).toContainText('image/webp')
  await openTool(page, 'image-format')
  await page.getByLabel('Source image', { exact: true }).setInputFiles(image)
  await page.getByLabel('Output format').selectOption('JPEG')
  await page.getByRole('button', { name: 'Convert image', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Download sample.jpg' })).toBeVisible()
  await openTool(page, 'qr-code')
  await page.getByLabel('Source input', { exact: true }).waitFor()
  await page.waitForLoadState('networkidle')
  const connections: string[] = []
  page.on('request', request => { if (/^https?:/.test(request.url())) connections.push(request.resourceType()) })
  page.on('websocket', () => connections.push('websocket'))
  await page.getByLabel('Source input', { exact: true }).fill('개발 도구 🧰')
  await page.getByRole('button', { name: 'Generate QR code' }).click()
  const qr = page.getByRole('img', { name: 'Generated output' })
  await expect(qr).toBeVisible()
  await expect.poll(() => qr.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(100)
  await expect(page.getByRole('link', { name: 'Download qr-code.png' })).toBeVisible()
  expect(connections).toEqual([])
})
