// Run with Playwright and Chromium available, against a local or hosted VitePress build.
// node tests/check-homepage.cjs http://127.0.0.1:4173
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function verify(page, scheme) {
  await page.emulateMedia({ colorScheme: scheme })
  await page.goto(process.argv[2] || 'http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[2544, 1465], [1359, 1465], [1920, 1080], [1366, 768], [390, 844]]) {
    await page.setViewportSize({ width, height })
    const layout = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect()
      const scene = box('.scene')
      return {
        width: scene.width,
        gap: scene.top - box('.capabilities').bottom,
        overflow: Math.max(document.documentElement.scrollWidth - innerWidth,
          document.documentElement.scrollHeight - innerHeight),
      }
    })
    const label = `${scheme} ${width}×${height}`
    assert.ok(layout.overflow <= 1, `${label} homepage should fit the viewport`)
    if (width >= 1280) {
      assert.ok(layout.gap >= 0 && layout.gap <= 32, `${label} gap before diagram is ${layout.gap}px`)
    }
    if (width >= 1920) assert.ok(layout.width >= 1320, `${label} diagram too small`)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  const dialog = page.locator('dialog')
  const models = page.locator('a.model')
  assert.equal(await models.count(), 2)
  for (let i = 0; i < 12; i++) {
    const model = models.nth(i % 2)
    await model.focus()
    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'visible' })
    // The previous close event can arrive after the next dialog opens.
    await page.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    assert.ok(await dialog.isVisible(), 'Reopening the dialog must keep it visible')
    const selected = dialog.locator('.choices button[aria-pressed="true"]').first()
    assert.equal(await selected.innerText(), i % 2 ? 'Lite' : 'Full MBD')
    if (i % 3 === 0) await page.mouse.click(4, 4)
    else await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(new URL(page.url()).hash, '')
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(8000)
    for (const scheme of ['light', 'dark']) await verify(page, scheme)
    console.log('Homepage layout and model dialogs passed in both browser themes.')
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
