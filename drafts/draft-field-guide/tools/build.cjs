// Builds review.html: the whole Field Guide draft on one page (the hub text, then all 22 entries with the game's pictures), for the owner to
// read before anything becomes a real page on the site, and takes designs/review-*.png.   node build.cjs   (MINITUDE_CHANNEL=chrome for pictures)
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url')
const ROOT = path.join(__dirname, '..')
const entries = require('../content.cjs'), { hub, compare } = require('../extras.cjs')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const words = entries.reduce((n, e) => n + e.body.flatMap((b) => b[1]).join(' ').split(/\s+/).length, 0)

const toc = entries.map((e, i) => `<li><a href="#${e.slug}">${i < 20 ? `World ${i + 1}: ` : ''}${esc(e.name)}</a> <span>${esc(e.top)}${e.bottom ? ' to ' + esc(e.bottom) : ''}</span></li>`).join('\n')
const card = (e, i) => `
<article class="entry" id="${e.slug}">
  <div class="kicker">${i < 20 ? 'World ' + (i + 1) + ' of 21' : e.slot === 35 ? 'World 21 of 21' : 'Between worlds 20 and 21'} · /field-guide/${e.slug}</div>
  <h2>${esc(e.name)}</h2>
  <img class="pic" src="../../packages/web/public/assets/world/i${e.slot}.png" width="320" height="180" alt="The ${esc(e.name)} world in Minitude">
  <p class="lede">${esc(e.lede)}</p>
  <dl class="facts">
    <div><dt>Your size</dt><dd>${esc(e.top)}${e.bottom ? ' down to ' + esc(e.bottom) : ''}</dd></div>
    <div><dt>In the game</dt><dd>${esc(e.points)} points</dd></div>
    <div><dt>How it is seen</dt><dd>${esc(e.seen)}</dd></div>
  </dl>
  ${e.body.map(([h, ps]) => `<h3>${esc(h)}</h3>\n  ${ps.map((p) => `<p>${esc(p)}</p>`).join('\n  ')}`).join('\n  ')}
  <h3>Sizes for comparison</h3>
  <table>${(compare[e.slot] || []).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>
  <p class="nav">${i > 0 ? `← ${esc(entries[i - 1].name)}` : ''}${i > 0 && i < entries.length - 1 ? ' · ' : ''}${i < entries.length - 1 ? `${esc(entries[i + 1].name)} →` : ''}</p>
</article>`

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Field Guide to the very small (draft)</title>
<style>
@font-face { font-family: 'Silkscreen'; src: url('../../packages/web/public/fonts/Silkscreen-Regular.ttf'); font-weight: 400; }
@font-face { font-family: 'Silkscreen'; src: url('../../packages/web/public/fonts/Silkscreen-Bold.ttf'); font-weight: 700; }
:root { --ink: #070b17; --panel: #0b1122; --line: rgba(110,124,170,.32); --off: #eef2ff; --body: #d3daf0; --soft: #a3b0d6; --faint: #8190bb; --pixel: 'Silkscreen', monospace; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--ink); color: var(--body); font: 17px/1.65 Georgia, 'Times New Roman', serif; }
main { max-width: 760px; margin: 0 auto; padding: 30px 22px 80px; }
.draft { padding: 12px 14px; border: 1px dashed #ffd866; color: #ffe9a0; font: 14px/1.5 system-ui, sans-serif; margin-bottom: 26px; }
h1 { font: 700 24px/1.25 var(--pixel); letter-spacing: .05em; color: var(--off); margin: 0 0 12px; }
h2 { font: 700 20px/1.2 var(--pixel); letter-spacing: .06em; color: var(--off); margin: 4px 0 14px; }
h3 { font: 700 13px/1.3 var(--pixel); letter-spacing: .12em; text-transform: uppercase; color: var(--soft); margin: 22px 0 6px; }
p { margin: 0 0 12px; }
.lede { font-size: 19px; color: var(--off); font-style: italic; }
.kicker { font: 700 11px/1.3 var(--pixel); letter-spacing: .12em; color: var(--faint); }
.pic { width: 100%; height: auto; image-rendering: pixelated; border: 1px solid var(--line); margin: 4px 0 14px; display: block; }
.entry { padding: 30px 0 26px; border-top: 1px solid var(--line); }
.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0 0 8px; font: 14px/1.4 system-ui, sans-serif; }
.facts div { background: var(--panel); border: 1px solid var(--line); padding: 8px 10px; }
.facts dt { font: 700 10px/1.2 var(--pixel); letter-spacing: .1em; color: var(--faint); text-transform: uppercase; margin-bottom: 4px; }
.facts dd { margin: 0; color: var(--off); }
@media (max-width: 640px) { .facts { grid-template-columns: 1fr; } }
table { border-collapse: collapse; width: 100%; font: 15px/1.4 system-ui, sans-serif; }
td { padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
td:last-child { color: var(--off); white-space: nowrap; text-align: right; }
.nav { margin-top: 16px; font: 14px/1.4 system-ui, sans-serif; color: var(--faint); }
.toc { background: var(--panel); border: 1px solid var(--line); padding: 14px 18px; font: 15px/1.6 system-ui, sans-serif; }
.toc ol { margin: 6px 0 0; padding-left: 22px; }
.toc span { color: var(--faint); font-size: 13px; }
.units td:first-child { white-space: nowrap; color: var(--off); }
.units td:last-child { white-space: normal; text-align: left; color: var(--body); }
</style></head>
<body><main>
<div class="draft"><b>DRAFT for review, ${new Date().toISOString().slice(0, 10)}.</b> Everything on this one page would become ${entries.length + 1} pages on the site: a hub at <b>minitude.io/field-guide</b> and one page per world (the address of each is under its number). About ${words.toLocaleString('en')} words of text, plus a comparison table per world. Read for facts, tone and anything you would cut or add. Nothing here is live.</div>
<h1>${esc(hub.title).toUpperCase()}</h1>
<p class="lede">${esc(hub.lede)}</p>
${hub.intro.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<h3>The units in this guide</h3>
<table class="units">${hub.scale.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>
<h3>The worlds</h3>
<nav class="toc"><ol>${toc}</ol></nav>
${entries.map(card).join('\n')}
</main></body></html>`
fs.writeFileSync(path.join(ROOT, 'review.html'), html)
console.log(`wrote review.html: ${entries.length} entries, about ${words} words of text`)

if (process.argv.includes('--shots')) {
  const { chromium } = require('../../../tools/browser-test/node_modules/playwright')
  ;(async () => {
    const br = await chromium.launch({ channel: process.env.MINITUDE_CHANNEL || 'chrome' })
    const p = await br.newPage({ viewport: { width: 900, height: 1200 } })
    const errs = []; p.on('pageerror', (e) => errs.push(e.message))
    await p.goto(pathToFileURL(path.join(ROOT, 'review.html')).href)
    await p.waitForTimeout(600)
    fs.mkdirSync(path.join(ROOT, 'designs'), { recursive: true })
    await p.screenshot({ path: path.join(ROOT, 'designs', 'review-top.png') })
    for (const id of ['germ-reef', 'the-great-empty', 'planck-foam']) {
      const el = await p.$('#' + id)
      await el.screenshot({ path: path.join(ROOT, 'designs', `review-${id}.png`) })
    }
    await br.close()
    console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors; pictures in designs/')
  })().catch((e) => { console.error(e); process.exit(1) })
}
