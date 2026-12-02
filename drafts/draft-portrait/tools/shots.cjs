// Takes the pictures of both drafts: designs/sheet.png + designs/phone-<n>.png (portrait.html, upright) and designs/landscape-sheet.png +
// designs/landscape-<n>.png (landscape.html, a phone held sideways).   MINITUDE_CHANNEL=chrome node shots.cjs
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url')
const { chromium } = require('../../../tools/browser-test/node_modules/playwright')
const ROOT = path.join(__dirname, '..')
;(async () => {
  const br = await chromium.launch({ channel: process.env.MINITUDE_CHANNEL || 'chrome' })
  const p = await br.newPage({ viewport: { width: 1420, height: 1000 }, deviceScaleFactor: 1 })
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('requestfailed', (r) => errs.push('missing ' + r.url()))
  fs.mkdirSync(path.join(ROOT, 'designs'), { recursive: true })
  let n = 0
  for (const [file, sheet, each, width] of [['portrait.html', 'sheet', 'phone', 1420], ['landscape.html', 'landscape-sheet', 'landscape', 1900]]) {
    await p.setViewportSize({ width, height: 1000 })
    await p.goto(pathToFileURL(path.join(ROOT, file)).href)
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500)
    await p.screenshot({ path: path.join(ROOT, 'designs', sheet + '.png'), fullPage: true })
    const phones = await p.$$('.phone')
    for (let i = 0; i < phones.length; i++) await phones[i].screenshot({ path: path.join(ROOT, 'designs', `${each}-${i + 1}.png`) })
    n += phones.length
  }
  await br.close()
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : `no page errors; wrote both sheets and ${n} phones`)
})().catch((e) => { console.error(e); process.exit(1) })
