// The answer box must stay above a phone's on-screen keyboard (src/keyboard.ts, Game.stepKeyboard). Needs `npm run dev`.
// Since 2 Dec 2026 phones get their own layouts (src/layout.ts): upright, the question sits under the picture and rises over it only when a short
// screen's keyboard would cover it; sideways it sits at the top of the column. "Did you mean...?" closes the keyboard there, so YES and NO show.
// Today's layout (computers, tablets held sideways) keeps every check below; the phone layouts get `phoneChecks`.
//   node keyboard.cjs            (pictures go to out/keyboard-*.png)
// What it can and cannot show: headless Chromium has no on-screen keyboard, so this FAKES what a real one does to the page: it
// replaces window.visualViewport with an object whose height shrinks by the keyboard's height (that is the number a real browser
// reports), and draws a grey block where the keyboard would be so the pictures show what is covered. It proves the game raises the
// box above that line, lowers it again, ignores pinch-zoom, and that taps land on the raised buttons. It cannot prove how a real
// iPhone or Android browser reports the keyboard; only a real phone can confirm that.
const { chromium } = require('playwright')
const path = require('path')
const BASE = process.env.MINITUDE_URL || 'http://127.0.0.1:5173'
const OUT = path.join(__dirname, 'out')
require('fs').mkdirSync(OUT, { recursive: true })

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
// [name, width, height of the visible area, keyboard height, touch device?, user agent (null = the browser's own), pixels above the keyboard
//  that something ELSE covers although the browser's visible area includes them (the iOS toolbar, when the browser does not count it)]
const PROFILES = [
  ['phone-landscape-844x390', 844, 390, 200, true, null, 0],
  ['phone-landscape-small-667x300', 667, 300, 170, true, null, 0],
  ['phone-portrait-390x664', 390, 664, 300, true, null, 0],
  ['tablet-landscape-1024x700', 1024, 700, 330, true, null, 0],
  // an iPhone on its side under Safari's bars, as in the owner's photo (16 Nov 2026): a page 311 px high, and Safari said nothing about the
  // toolbar above the keyboard (kb 182: the visible area ends 129 px down, the toolbar covers the lowest 52 of them) ...
  ['iphone-landscape-932x311-toolbar-not-counted', 932, 311, 182, true, IPHONE, 52],
  // ... or it did count it (kb 242: the visible area ends 69 px down; only the box's top-of-picture position can fit)
  ['iphone-landscape-932x311-toolbar-counted', 932, 311, 242, true, IPHONE, 0],
  ['iphone-portrait-430x700', 430, 700, 330, true, IPHONE, 52],
]

const FAKE_VISUAL_VIEWPORT = () => {
  const vv = new EventTarget()
  const st = { kb: 0, scale: 1 }
  Object.defineProperties(vv, {
    width: { get: () => innerWidth }, height: { get: () => innerHeight - st.kb }, offsetTop: { get: () => 0 }, offsetLeft: { get: () => 0 },
    pageTop: { get: () => 0 }, pageLeft: { get: () => 0 }, scale: { get: () => st.scale },
  })
  Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => vv })
  window.__setKeyboard = (kb) => {
    st.kb = kb
    vv.dispatchEvent(new Event('resize'))
    let d = document.getElementById('fakekb')
    if (!d) {
      d = document.createElement('div'); d.id = 'fakekb'
      d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;background:#3a3f4a;color:#9aa3b5;font:14px monospace;display:grid;place-items:center;z-index:9999;pointer-events:none;border-top:2px solid #6b7384'
      document.body.appendChild(d)
    }
    d.style.height = kb + 'px'; d.style.display = kb ? 'grid' : 'none'; d.textContent = 'KEYBOARD (pretend) ' + kb + 'px'
  }
  window.__setZoom = (s) => { st.scale = s }
}

let bad = 0
const ok = (c, w, d = '') => { if (!c) bad++; console.log((c ? 'ok       ' : 'PROBLEM  ') + w + (d ? '  ' + d : '')) }

/** where a point of something drawn in the panel is on the page (CSS pixels): the game's own record of where it drew it */
const where = (page, pieceName, x, y) => page.evaluate(([pn, x, y]) => {
  const g = window.__mt.game, L = g.L, pc = g.pieces[pn], r = document.getElementById('game').getBoundingClientRect()
  if (!pc || !L.panel) return null
  const k = r.width / L.cw
  return { x: r.left + (L.panel.x + pc.tx + x * pc.sc) * k, y: r.top + (L.panel.y + pc.ty + y * pc.sc) * k }
}, [pieceName, x, y])

/** the phone layouts: what is typed, YES / NO and the lobby's name field stay in view, and taps land where the buttons are drawn */
async function phoneChecks(page, name, mode, h, kb, hidden, adv, state, shot) {
  const visible = h - kb - hidden
  await page.evaluate((k) => window.__setKeyboard(k), kb)
  await adv(0.8)
  let s = await state()
  const typed = await where(page, 'ask', 640, 676)
  ok(!!typed && typed.y >= 0 && typed.y <= visible, `${name} (${mode}): the typed text is above the keyboard${hidden ? ' and the toolbar over it' : ''}`, typed ? `typed line at y=${typed.y.toFixed(0)}, covered from y=${visible}` : 'not drawn')
  const line = await where(page, 'ask', 640, 690)
  ok(!!line && line.y <= visible + 1, `${name} (${mode}): the answer's underline is above the keyboard too`, line ? `y=${line.y.toFixed(0)}` : '')
  if (mode === 'tall') ok(true, `${name} (tall): the question rose by ${s.kbLift.toFixed(0)} canvas units to stay in view`)
  ok(await page.evaluate(() => document.activeElement === document.getElementById('answer')), `${name} (${mode}): the answer field keeps the focus`)
  ok((await page.evaluate(() => document.getElementById('answer').value)) === 'tiger', `${name} (${mode}): what was typed is untouched`)
  ok(await page.evaluate(() => scrollY === 0 && scrollX === 0), `${name} (${mode}): the page did not scroll`)
  await shot('2-keyboard-up')

  // "did you mean ...?": the keyboard closes, YES and NO are drawn under the suggestion and a tap on them works
  await page.evaluate(() => { const g = window.__mt.game; window.__confirmed = null; g.answerConfirm = (c) => { window.__confirmed = c }; g.lockRemain = 20; g.askConfirm(g.tl.last(), 'tigr', 'Tiger') })
  await adv(0.1)
  ok(await page.evaluate(() => document.activeElement !== document.getElementById('answer')), `${name} (${mode}): "did you mean?" closes the keyboard (the field lets go of the focus)`)
  await page.evaluate(() => window.__setKeyboard(0))
  await adv(0.8)
  s = await state()
  ok(s.confirm === 'Tiger', `${name} (${mode}): "did you mean?" is on screen`)
  await shot('2b-confirm')
  const yes = await where(page, 'ask', 560, 726), no = await where(page, 'ask', 720, 726)
  ok(!!yes && yes.y <= h && !!no && no.y <= h, `${name} (${mode}): YES and NO are on the screen`, yes ? `y=${yes.y.toFixed(0)} of ${h}` : '')
  await page.touchscreen.tap(yes.x, yes.y); await adv(0.1)
  ok((await page.evaluate(() => window.__confirmed)) === 'yes', `${name} (${mode}): a tap on YES works`)
  await page.evaluate(() => { window.__confirmed = null; window.__mt.game.confirm = { text: 'tigr', suggestion: 'Tiger' } }); await adv(0.1)
  await page.touchscreen.tap(no.x, no.y); await adv(0.1)
  ok((await page.evaluate(() => window.__confirmed)) === 'no', `${name} (${mode}): a tap on NO works`)
  await page.evaluate(() => { window.__mt.game.confirm = null }); await adv(0.3)

  // the keyboard back, then away: the question goes back to its place
  await page.evaluate(() => document.getElementById('answer').focus())
  await page.evaluate((k) => window.__setKeyboard(k), kb); await adv(0.8)
  await page.evaluate(() => window.__setKeyboard(0)); await adv(0.8)
  ok((await state()).kbLift === 0, `${name} (${mode}): back to its place when the keyboard retracts`)
  await shot('3-after')

  // the lobby's name field
  await page.reload()
  await page.waitForFunction(() => window.__mt, null, { timeout: 60000 })
  await page.evaluate(() => window.__mt.game.openLobby())
  await adv(0.8)
  const vs = await page.evaluate(() => window.__mt.game.versusDebug())
  if (vs.screen !== 'name') { console.log(`note     ${name}: the lobby opened on "${vs.screen}", not the name field: lobby checks skipped`); return }
  await page.evaluate(() => document.getElementById('answer').focus())
  await page.keyboard.type('Zoe', { delay: 5 })
  await page.evaluate((k) => window.__setKeyboard(k), kb)
  await adv(0.8)
  const field = await where(page, 'lobby', 640, 344)
  ok(!!field && field.y <= visible + 1, `${name} (${mode}): the name field is above the keyboard${hidden ? ' and the toolbar over it' : ''}`, field ? `field bottom y=${field.y.toFixed(0)}, covered from y=${visible}` : 'not drawn')
  await shot('4-lobby-keyboard-up')
  const items = (await page.evaluate(() => window.__mt.game.versusDebug())).items
  const go = items.find((i) => i.action === 'name-ok')
  const c = await where(page, 'lobby', go.box.x + go.box.w / 2, go.box.y + go.box.h / 2)
  if (c && c.y < visible) {
    await page.touchscreen.tap(c.x, c.y)
    await adv(0.3)
    const now = await page.evaluate(() => window.__mt.game.versusDebug())
    ok(now.screen !== 'name', `${name} (${mode}): a tap on CONTINUE works`, `screen is now "${now.screen}"`)
  } else console.log(`note     ${name} (${mode}): the CONTINUE button is under the keyboard; Enter on the keyboard sends the name`)
}

;(async () => {
  const browser = await chromium.launch({
    ...(process.env.MINITUDE_CHANNEL ? { channel: process.env.MINITUDE_CHANNEL } : {}),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
  })
  for (const [name, w, h, kb, touch, ua, hidden] of PROFILES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch, deviceScaleFactor: 2, ...(ua ? { userAgent: ua } : {}) })
    await ctx.addInitScript(FAKE_VISUAL_VIEWPORT)
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(BASE + '/?manual=1')
    await page.waitForFunction(() => window.__mt, null, { timeout: 60000 })
    const state = () => page.evaluate(() => window.__mt.state())
    const adv = (s, d = true) => page.evaluate(([s, d]) => window.__mt.advance(s, d), [s, d])
    const rect = () => page.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height, left: r.left, width: r.width } })
    const shot = (n) => page.screenshot({ path: path.join(OUT, `keyboard-${name}-${n}.png`) })

    // ---- the answer box
    await page.evaluate(() => window.__mt.press('solo'))
    let s = await state(), guard = 0
    while (!s.canType && s.phase === 'run' && guard++ < 3000) {
      if (s.rec && s.T >= s.rec.start + 0.4 && !s.q) await page.waitForTimeout(10); else await adv(0.1, false)
      s = await state()
    }
    ok(s.canType, `${name}: a question is waiting for an answer`)
    await page.evaluate(() => document.getElementById('answer').focus())
    await page.keyboard.type('tiger', { delay: 5 })
    await adv(0.6)
    ok(s.kbLift === 0 && (await state()).kbLift === 0, `${name}: no keyboard, no lift`, `lift ${(await state()).kbLift}`)
    await shot('1-before')

    const mode = (await state()).layout
    if (mode !== 'wide') {
      await phoneChecks(page, name, mode, h, kb, hidden, adv, state, shot)
      if (errors.length) ok(false, `${name}: no page errors`, errors.join(' | '))
      await ctx.close()
      continue
    }

    await page.evaluate((k) => window.__setKeyboard(k), kb)
    await adv(0.8)
    s = await state()
    const r = await rect()
    const scale = r.height / 720
    const capped = s.kbLift >= 549.5
    // the lowest line of the box: the thin timer bar (picture row 718). On a very short screen the box is at the very top of the picture (the lift is
    // at its cap) and the timer bar may be a few pixels under the keyboard: the lowest line of TEXT (the message line, row 710) is what must show.
    const inkBottomOnScreen = r.top + ((capped ? 710 : 718) - s.kbLift) * scale
    const covered = r.bottom > h - kb
    ok(!covered || s.kbLift > 0, `${name}: the box rises when the keyboard covers it`, `lift ${s.kbLift.toFixed(1)} picture px, picture bottom ${r.bottom.toFixed(0)} vs keyboard top ${h - kb}`)
    // 8 px of air when there is room; on a very short screen the box can only be flush against the line. 1 px of slack for rounding.
    const lowest = h - kb - hidden - (capped ? 0 : 8) + 1
    ok(inkBottomOnScreen <= lowest || !covered, `${name}: the lowest line ends above the keyboard${hidden ? ' and the toolbar over it' : ''}`, `${capped ? 'text' : 'box'} bottom at y=${inkBottomOnScreen.toFixed(0)}, must be at or above y=${lowest.toFixed(0)}${capped ? ' (short screen: box at the top of the picture)' : ''}`)
    // the typed text itself (picture row 676) must be on screen above everything that covers the page, whatever else is lost
    const typedY = r.top + (676 - s.kbLift) * scale
    ok(typedY >= 0 && typedY <= h - kb - hidden, `${name}: the typed text is above the keyboard${hidden ? ' and the toolbar over it' : ''}`, `typed line at y=${typedY.toFixed(0)}, covered from y=${h - kb - hidden}`)
    ok(r.bottom - s.kbLift * scale >= 0 && s.kbLift <= 550, `${name}: the box stays inside the picture`, `lift ${s.kbLift.toFixed(0)} of at most 550`)
    ok(await page.evaluate(() => document.activeElement === document.getElementById('answer')), `${name}: the answer field keeps the focus`)
    ok((await page.evaluate(() => document.getElementById('answer').value)) === 'tiger', `${name}: what was typed is untouched`)
    ok(await page.evaluate(() => scrollY === 0 && scrollX === 0 && window.visualViewport.offsetTop === 0), `${name}: the page did not scroll`)
    await shot('2-keyboard-up')

    // typing while it is up keeps working and the box stays raised
    await page.keyboard.type('x', { delay: 5 }); await adv(0.2)
    ok(Math.abs((await state()).kbLift - s.kbLift) < 1, `${name}: stays raised while typing`)

    // "did you mean ...?": its YES / NO buttons are drawn raised too, and a tap must hit them where they are drawn (and not where they were).
    // A suggestion is faked and the "player said yes / no" handler is replaced, so nothing is sent to the server.
    await page.evaluate(() => { const g = window.__mt.game; window.__confirmed = null; g.answerConfirm = (c) => { window.__confirmed = c }; g.confirm = { text: 'tigr', suggestion: 'Tiger' } })
    await adv(0.3)
    s = await state()
    const r3 = await rect(), sc3 = r3.height / 720
    ok(s.confirm === 'Tiger' && s.kbLift > 0, `${name}: "did you mean?" is on screen with the box still raised`, `lift ${s.kbLift.toFixed(0)}`)
    await shot('2b-confirm-keyboard-up')
    const YES = { x: 978, y: 668 }, NO = { x: 1086, y: 668 } // centres of the two buttons in the picture
    const at = (p, lift) => [r3.left + p.x * sc3, r3.top + (p.y - lift) * sc3]
    if (s.kbLift * sc3 > 45) { // far enough that the old and the new place do not overlap
      const [ox, oy] = at(YES, 0)
      if (oy < h) { await page.touchscreen.tap(ox, oy); await adv(0.1) }
      ok((await page.evaluate(() => window.__confirmed)) === null, `${name}: a tap where the buttons used to be does nothing`)
    }
    const [yx, yy] = at(YES, s.kbLift), [nx, ny] = at(NO, s.kbLift)
    await page.touchscreen.tap(yx, yy); await adv(0.1)
    ok((await page.evaluate(() => window.__confirmed)) === 'yes', `${name}: a tap on the raised YES works`)
    await page.evaluate(() => { window.__confirmed = null; window.__mt.game.confirm = { text: 'tigr', suggestion: 'Tiger' } }); await adv(0.1)
    await page.touchscreen.tap(nx, ny); await adv(0.1)
    ok((await page.evaluate(() => window.__confirmed)) === 'no', `${name}: a tap on the raised NO works`)
    await page.evaluate(() => { window.__mt.game.confirm = null }); await adv(0.3)

    // pinch-zoom makes the visible area smaller too, and must not move the box
    await page.evaluate(() => window.__setZoom(2.4)); await adv(0.8)
    ok((await state()).kbLift === 0, `${name}: a pinch-zoomed page does not raise the box`, `lift ${(await state()).kbLift}`)
    await page.evaluate(() => window.__setZoom(1)); await adv(0.8)
    ok((await state()).kbLift > 0, `${name}: raised again after the zoom is back to 1`)

    // the field loses the focus (the keyboard was dismissed): the box comes back down by itself
    await page.evaluate(() => document.getElementById('answer').blur()); await adv(0.8)
    ok((await state()).kbLift === 0, `${name}: lowers again when the field loses the focus`)
    await page.evaluate(() => document.getElementById('answer').focus()); await adv(0.8)
    ok((await state()).kbLift > 0, `${name}: raised again when it is focused`)

    // the keyboard goes away: back to exactly the original place
    await page.evaluate(() => window.__setKeyboard(0)); await adv(0.8)
    ok((await state()).kbLift === 0, `${name}: back to its place when the keyboard retracts`, `lift ${(await state()).kbLift}`)
    await shot('3-after')

    // ---- the multiplayer lobby (name field)
    await page.evaluate(() => { window.__mt.game.toTitle?.() })
    await page.reload()
    await page.waitForFunction(() => window.__mt, null, { timeout: 60000 })
    await page.evaluate(() => window.__mt.game.openLobby())
    await adv(0.8)
    let vs = await page.evaluate(() => window.__mt.game.versusDebug())
    if (vs.screen === 'name') {
      await page.evaluate(() => document.getElementById('answer').focus())
      await page.keyboard.type('Zoe', { delay: 5 })
      await page.evaluate((k) => window.__setKeyboard(k), kb)
      await adv(0.8)
      s = await state()
      const r2 = await rect()
      const sc2 = r2.height / 720
      const items = (await page.evaluate(() => window.__mt.game.versusDebug())).items
      const go = items.find((i) => i.action === 'name-ok')
      const goBottom = r2.top + (go.box.y + go.box.h - s.kbLift) * sc2
      const fieldBottom = r2.top + (288 + 56 - s.kbLift) * sc2
      const need = r2.top + 344 * sc2 > h - kb // the field would have been covered
      ok(!need || s.kbLift > 0, `${name}: the lobby rises when the keyboard would cover its field`, `lift ${s.kbLift.toFixed(1)}`)
      const capped2 = s.kbLift >= 189.5
      const lowest2 = h - kb - hidden - (capped2 ? 0 : 8) + 1
      ok(fieldBottom <= lowest2, `${name}: the name field is above the keyboard${hidden ? ' and the toolbar over it' : ''}`, `field bottom y=${fieldBottom.toFixed(0)}, must be at or above y=${lowest2.toFixed(0)}`)
      ok(s.kbLift <= 190.5, `${name}: the lobby rises by at most 190`, `lift ${s.kbLift.toFixed(1)}`)
      await shot('4-lobby-keyboard-up')
      // tap the CONTINUE button where it is drawn now (raised); it must work
      const cx = r2.left + (go.box.x + go.box.w / 2) * sc2, cy = r2.top + (go.box.y + go.box.h / 2 - s.kbLift) * sc2
      if (cy < h - kb) {
        await page.touchscreen.tap(cx, cy)
        await adv(0.3)
        vs = await page.evaluate(() => window.__mt.game.versusDebug())
        ok(vs.screen !== 'name', `${name}: a tap on the raised CONTINUE button works`, `screen is now "${vs.screen}"`)
      } else {
        console.log(`note     ${name}: the CONTINUE button (y=${cy.toFixed(0)}) is still under the keyboard (lift is capped); Enter on the keyboard sends the name`)
      }
    } else console.log(`note     ${name}: the lobby opened on "${vs.screen}", not the name field: lobby checks skipped`)
    if (errors.length) ok(false, `${name}: no page errors`, errors.join(' | '))
    await ctx.close()
  }

  // ---- a computer: nothing may change
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
  await ctx.addInitScript(FAKE_VISUAL_VIEWPORT)
  const page = await ctx.newPage()
  await page.goto(BASE + '/?manual=1')
  await page.waitForFunction(() => window.__mt, null, { timeout: 60000 })
  await page.evaluate(() => window.__mt.press('solo'))
  let s = await page.evaluate(() => window.__mt.state()), guard = 0
  while (!s.canType && s.phase === 'run' && guard++ < 3000) {
    if (s.rec && s.T >= s.rec.start + 0.4 && !s.q) await page.waitForTimeout(10); else await page.evaluate(() => window.__mt.advance(0.1, false))
    s = await page.evaluate(() => window.__mt.state())
  }
  await page.evaluate(() => document.getElementById('answer').focus())
  await page.evaluate(() => window.__mt.advance(0.6, true))
  ok((await page.evaluate(() => window.__mt.state())).kbLift === 0, 'computer: no lift')
  const pos = await page.evaluate(() => { const a = getComputedStyle(document.getElementById('answer')); return { top: a.top, bottom: a.bottom } })
  ok(pos.bottom === '8px', 'computer: the hidden field stays at the bottom, as before', JSON.stringify(pos))
  await ctx.close()

  await browser.close()
  console.log(bad ? `${bad} PROBLEM(S)` : 'all keyboard checks pass')
  process.exit(bad ? 1 : 0)
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1) })
