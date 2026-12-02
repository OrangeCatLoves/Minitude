// The phone layouts (src/layout.ts; the owner's drafts of 2 Dec 2026, drafts/draft-portrait): opens the game as a phone held upright and held
// sideways (Safari's bars showing, and from the home screen), plays a run and takes pictures of the title, a question, the reveal and the report.
// Checks the layout chosen, that the picture is whole, that a TAP on the title's PLAY and on the report's HOME reaches the right button (the touch
// is turned back into the panel's own coordinates), the small buttons' places, and no page errors.
//   MINITUDE_URL=http://127.0.0.1:8792 MINITUDE_CHANNEL=chrome node phone-layouts.cjs
const { open, pick, OUT } = require('./lib.cjs')
const path = require('path')

const PHONES = [
  { name: 'tall', size: { width: 402, height: 780 }, want: 'tall' },          // iPhone 16 Pro upright in Safari (about what is free)
  { name: 'side', size: { width: 874, height: 290 }, want: 'side' },          // the same held sideways in Safari, both bars showing
  { name: 'sideapp', size: { width: 874, height: 402 }, want: 'side' },       // from the home screen: no bars
]

;(async () => {
  let failed = 0
  for (const ph of PHONES) {
    const t = await open(true, { phone: ph.size })
    const { page, logs } = t
    const ok = (c, m) => { if (!c) { failed++; console.log('  FAIL ' + ph.name + ': ' + m) } else console.log('  ok   ' + ph.name + ': ' + m) }
    const snap = (n) => page.screenshot({ path: path.join(OUT, `phone_${ph.name}_${n}.png`) })
    // where something drawn in the panel is on the page (CSS pixels): the game's own record of where it drew it
    const panelPoint = (pieceName, x, y) => page.evaluate(([pn, x, y]) => {
      const g = window.__mt.game, L = g.L, pc = g.pieces[pn], r = document.getElementById('game').getBoundingClientRect()
      if (!pc || !L.panel) return null
      const k = r.width / L.cw
      return { x: r.left + (L.panel.x + pc.tx + x * pc.sc) * k, y: r.top + (L.panel.y + pc.ty + y * pc.sc) * k }
    }, [pieceName, x, y])

    await t.adv(3.5, true)
    await page.waitForTimeout(150)
    let s = await t.state()
    ok(s.layout === ph.want, `the layout is ${s.layout} (want ${ph.want})`)
    const geo = await page.evaluate(() => { const g = window.__mt.game, L = g.L, r = document.getElementById('game').getBoundingClientRect(); return { L: { pic: L.pic, panel: L.panel, cw: L.cw, ch: L.ch }, r: { l: r.left, t: r.top, w: r.width, h: r.height }, vw: innerWidth, vh: innerHeight } })
    ok(geo.r.w <= geo.vw + 1 && geo.r.h <= geo.vh + 1, `the canvas fits the screen (${Math.round(geo.r.w)} x ${Math.round(geo.r.h)} in ${geo.vw} x ${geo.vh})`)
    ok(geo.L.pic.w === 1280 && geo.L.pic.h === 720, 'the picture is whole (1280 x 720, never cut)')
    const chrome = await page.evaluate(() => ['mute', 'cabbtn', 'pagelinks'].map((id) => { const e = document.getElementById(id); const r = e.getBoundingClientRect(); return { id, vis: getComputedStyle(e).display !== 'none' && !e.hidden, l: r.left, t: r.top, r: r.right, b: r.bottom } }))
    for (const c of chrome) if (c.vis) ok(c.l >= -1 && c.r <= geo.vw + 1 && c.t >= -1 && c.b <= geo.vh + 1, `${c.id} is on the screen (${Math.round(c.l)},${Math.round(c.t)})`)
    await snap('1_title')

    // a TAP on PLAY (the solo button): the panel turns it back into the button's own coordinates
    const solo = await panelPoint('buttons', 640, 546)
    ok(!!solo, 'the title buttons were drawn in the panel')
    await page.touchscreen.tap(solo.x, solo.y)
    s = await t.state()
    ok(s.phase === 'run' || (await page.evaluate(() => window.__mt.game.pressedAt !== null)), 'a tap on SOLO RUN starts a run')
    s = await t.waitQuestion()
    await t.adv(1.0, true)
    await page.evaluate(() => { const g = window.__mt.game; g.typed = 'golden retr' })
    await t.adv(0.05, true)
    await snap('2_question')
    s = await t.answer(pick(s.q.id, 2))
    await t.gotoT(s.rec.rev + 0.5); await t.adv(0, true)
    await snap('3_reveal')
    for (let i = 1; i < 7; i++) {
      await t.gotoT(s.rec.next + 0.05)
      s = await t.waitQuestion()
      s = await t.answer(pick(s.q.id, [0, 1, 3, 2, 4, 1][i - 1]))
    }
    await t.gotoT(s.rec.next + 3.4); await t.adv(0, true)
    s = await t.state()
    ok(s.phase === 'report', 'the run ends on the report')
    await snap('4_report')
    // a TAP on HOME in the report's column
    const home = await page.evaluate(() => { const g = window.__mt.game; const b = g.reportGeo.home; return { x: b.x + b.w / 2, y: b.y + b.h / 2 } })
    const hp = await panelPoint('report', home.x, home.y)
    await page.touchscreen.tap(hp.x, hp.y)
    await t.adv(0.2, true)
    s = await t.state()
    ok(s.phase === 'title', 'a tap on HOME goes back to the title')
    const bad = logs.filter((l) => !/favicon|404|Failed to load resource|GPU stall|WebGL|GL Driver/.test(l))
    ok(bad.length === 0, 'no page errors' + (bad.length ? ': ' + bad.join(' | ') : ''))
    await t.browser.close()
  }
  console.log(failed ? `phone-layouts: ${failed} FAILED` : 'phone-layouts: all checks passed')
  process.exit(failed ? 1 : 0)
})().catch((e) => { console.error('FAILED:', e); process.exit(1) })
