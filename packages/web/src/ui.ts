/** The interface: top bar, depth rail, scale bar, the question / roll / result block, landing lines, title screen and report. */
import { CYAN, FAINT, GEM_COUNTER, H, LINE, OFF, OKG, SOFT, W, AMBER } from './config'
import { backOut, clamp01, easeInOut, easeOut, lerp, lerpc, rgb, smooth, ck, type RGB } from './util'
import { ctxOf, drawText, mkCanvas, PXF, radialAdd, rect, SILF, stext, textWidth, wrapText, type Ctx } from './draw'
import type { Rec, Timeline, Cam } from './timeline'
import { GEM_TIER, N_WORLDS, TIERS, MAX_POINTS_DISPLAY, stageOfPoints, worldOfSlot, worldNoOfSlot, type ReportData, type RunRecord } from '@minitude/core'
import type { Gems } from './celebrate'

export const WARN: RGB = [255, 130, 100]

/** draw a group of elements and fade the whole group in by alpha (no boxes means no cut-outs, so this is enough) */
export class Groups {
  private cv = mkCanvas(W, H)
  private c = ctxOf(this.cv)
  draw(main: Ctx, alpha: number, fn: (c: Ctx) => void): void {
    if (alpha <= 0.004) return
    if (alpha >= 0.999) { fn(main); return }
    this.c.clearRect(0, 0, W, H)
    fn(this.c)
    main.save()
    main.globalAlpha = alpha
    main.drawImage(this.cv, 0, 0)
    main.restore()
  }
}

// ------------------------------------------------------------------ top: round dots, size, world, depth rail
export const RY0 = 118, RY1 = 592, RX = 1254
const ry = (u: number) => RY0 + ((RY1 - RY0) * Math.max(0, Math.min(35, u))) / 35

/** the gem counter in the top bar: shown once the cabinet holds a gem (null = not shown) */
export interface HudGem { icon: HTMLCanvasElement; found: number; total: number }
export interface HudState { nsq: number; curOpen: number; sizeTxt: string; dots: (RGB | null)[]; gem: HudGem | null }

export function hud(c: Ctx, S: HudState, cam: Cam, dy = 0): void {
  const x0 = 640 - Math.trunc((7 * 14 + 6 * 10) / 2), y = 19 + dy
  for (let k = 0; k < 7; k++) {
    const xx = x0 + k * 24
    if (k < S.nsq) rect(c, xx, y, 14, 14, S.dots[k] ?? FAINT)
    else if (k === S.curOpen) { rect(c, xx, y, 14, 14, OFF); rect(c, xx + 3, y + 3, 8, 8, [7, 11, 23]) }
    else rect(c, xx, y, 14, 14, [52, 66, 112])
  }
  if (S.gem) {
    const [gx, gy] = GEM_COUNTER
    c.drawImage(S.gem.icon, Math.round(gx - S.gem.icon.width / 2), Math.round(gy - S.gem.icon.height / 2) + dy)
    stext(c, `${S.gem.found} / ${S.gem.total}`, gx + 20, gy + 5 + dy, SILF(13), [214, 200, 255], 2, 'l')
  }
  let fs = 34
  while (fs > 18 && textWidth(PXF(fs, 600), S.sizeTxt) > 230) fs--
  stext(c, S.sizeTxt, 1232, 52 + dy, PXF(fs, 600), OFF, 0, 'r')
  const j = Math.max(0, Math.min(35, Math.floor(cam.z + 1e-6)))
  const n = worldNoOfSlot(j)
  const name = worldOfSlot(j).name
  stext(c, n ? `${n}  ${name}` : name, 1232, 78 + dy, SILF(12), SOFT, 2, 'r')
}
export function hudDotsOnly(c: Ctx, dots: (RGB | null)[]): void {
  const x0 = 640 - Math.trunc((7 * 14 + 6 * 10) / 2)
  for (let k = 0; k < 7; k++) rect(c, x0 + k * 24, 19, 14, 14, dots[k] ?? FAINT)
}

export function rail(c: Ctx, tl: Timeline, t: number, cam: Cam, cur: Rec, final = false, dy = 0): void {
  const u = cam.u
  rect(c, RX - 1, RY0 + dy, 2, RY1 - RY0, [84, 98, 148])
  const ya_ = ry(20), yb_ = ry(35)
  for (let yy = Math.trunc(ya_); yy < Math.trunc(yb_); yy += 6) rect(c, RX - 1, yy + dy, 2, 3, [14, 20, 44])
  for (const rr of tl.recs) {
    if (!rr.known || rr.miss) continue
    if (t < rr.rev && !final) continue
    const col = TIERS[rr.ti].edge
    const ya = ry(rr.u0), yb = ry(rr.u1)
    const yf = final || !(rr.i === cur.i && t < rr.fe) ? yb : ry(Math.max(rr.u0, Math.min(rr.u1, u)))
    if (yf > ya) rect(c, RX - 2, Math.trunc(ya) + dy, 4, Math.trunc(yf) - Math.trunc(ya), col)
  }
  const ym = ry(u) + dy
  rect(c, RX - 9, ym - 2, 18, 5, [3, 5, 12])
  rect(c, RX - 8, ym - 1, 16, 3, OFF)
}

export function scalebar(c: Ctx, L: number, label: string, flash: number): void {
  L = Math.max(8, L)
  const x = 788, y = 532
  const col = lerpc([228, 234, 252], CYAN, flash)
  for (const [rx, ry_, rw, rh] of [[x - 1, y - 1, L + 2, 5], [x - 1, y - 7, 5, 17], [x + L - 4, y - 7, 5, 17]]) rect(c, rx, ry_, rw, rh, [3, 5, 12])
  rect(c, x, y, L, 3, col)
  rect(c, x, y - 6, 3, 15, col)
  rect(c, x + L - 3, y - 6, 3, 15, col)
  stext(c, label, x + L + 14, y + 8, PXF(22, 600), col, 0, 'l')
}

// ------------------------------------------------------------------ bottom: one block at a time
/**
 * How wide the bottom block may be, centred on x = 640: the whole 1280 in today's layout; in the phone panel (layout.ts) the panel's width in block
 * units, so the question wraps, small lines are cut and "did you mean" puts YES and NO under the answer instead of beside it. Set by the game
 * around the panel's drawing; 1280 the rest of the time.
 */
let UIW = W
export function setUiWidth(w: number): void { UIW = Math.max(320, Math.min(W, Math.round(w))) }
export const uiWidth = (): number => UIW
/** the panel is narrower than today's layout */
const narrow = (): boolean => UIW < 1000

function timerBar(c: Ctx, remain: number, total: number, dy = 0): void {
  const hot = remain < 8
  const w = (UIW * remain) / total
  rect(c, 640 - w / 2, 715 + dy, w, 3, hot ? [255, 122, 90] : [150, 162, 200])
}

export interface AskView {
  category: string
  prompt: string
  typed: string
  /** the answer was sent and the judge has not answered yet */
  checking: boolean
  /** the judge said valid */
  valid: boolean
  /** a line under the field, e.g. why the answer was not accepted */
  message: string
  /** the checker asks "did you mean ...?": the answer it suggests, or null when it is not asking */
  confirm: string | null
  remain: number
  total: number
  /** caret shows (blinks while idle) */
  caret: boolean
  /** 0..1 the field shakes after a rejected answer */
  shake: number
}
/** widest a line of the question may be: the screen is 1280 wide (less in the phone panel) */
const promptMaxW = (): number => Math.min(1160, UIW - 60)

/** The question. 34 px, smaller when it would run off the screen, and on two lines when even 24 px is too wide. */
export function promptLine(c: Ctx, prompt: string, dy = 0): void {
  const maxw = promptMaxW()
  if (narrow()) {
    // the phone panel: big, on up to two lines; three small lines only for a very long question
    for (let fs = 34; fs >= 22; fs -= 2) {
      const font = PXF(fs, 500)
      const lines = wrapText(font, prompt, maxw)
      if (lines.length === 1) { stext(c, prompt, 640, 614 + dy, font, OFF, 0, 'c'); return }
      if (lines.length === 2) { const gap = Math.round(fs * 0.92); lines.forEach((ln, k) => stext(c, ln, 640, 616 - gap + k * gap + dy, font, OFF, 0, 'c')); return }
    }
    const font = PXF(22, 500)
    wrapText(font, prompt, maxw).slice(0, 3).forEach((ln, k) => stext(c, ln, 640, 592 + k * 21 + dy, font, OFF, 0, 'c'))
    return
  }
  let fs = 34
  while (fs > 24 && textWidth(PXF(fs, 500), prompt) > maxw) fs -= 2
  const font = PXF(fs, 500)
  if (textWidth(font, prompt) <= maxw) { stext(c, prompt, 640, 614 + dy, font, OFF, 0, 'c'); return }
  const lines = wrapText(font, prompt, maxw).slice(0, 2)
  lines.forEach((ln, k) => stext(c, ln, 640, 602 + k * 28 + dy, font, OFF, 0, 'c'))
}
/** a line of text made smaller until it fits `maxw` (never below `min`) */
function fitSize(s: string, size: number, weight: number, maxw: number, min = 20): string {
  let fs = size
  while (fs > min && textWidth(PXF(fs, weight), s) > maxw) fs -= 2
  return PXF(fs, weight)
}

/** one line of small text that must fit: tighter letter spacing first, then a smaller size, then cut with "…" */
function fitSmall(s: string, maxw: number): { text: string; font: string; ls: number } {
  maxw = Math.min(maxw, UIW - 40)
  for (const [size, ls] of [[11, 2], [11, 1], [10, 1]] as const) {
    const font = SILF(size, false)
    if (textWidth(font, s, ls) <= maxw) return { text: s, font, ls }
  }
  const font = SILF(10, false)
  let cut = s
  while (cut.length > 1 && textWidth(font, cut + '…', 1) > maxw) cut = cut.slice(0, -1)
  return { text: cut + '…', font, ls: 1 }
}

/** the YES and NO buttons of "did you mean ...?": right of the answer field, or under it in the phone panel */
export const CONFIRM_BOXES: { yes: PlayBox; no: PlayBox } = {
  yes: { x: 930, y: 648, w: 96, h: 40 },
  no: { x: 1038, y: 648, w: 96, h: 40 },
}
export const CONFIRM_BOXES_NARROW: { yes: PlayBox; no: PlayBox } = {
  yes: { x: 640 - 150, y: 700, w: 140, h: 52 },
  no: { x: 640 + 10, y: 700, w: 140, h: 52 },
}
export const confirmBoxes = (): { yes: PlayBox; no: PlayBox } => (narrow() ? CONFIRM_BOXES_NARROW : CONFIRM_BOXES)

/** "did you mean ...?": the suggestion where the answer was, YES / NO, and the clock still running */
function askConfirm(c: Ctx, v: AskView, dy: number): void {
  const shown = v.confirm + '?'
  let fs = 38
  while (fs > 22 && textWidth(PXF(fs, 500), shown) > 500) fs -= 2
  stext(c, shown, 640, 676 + dy, PXF(fs, 500), CYAN, 0, 'c')
  rect(c, 380, 684 + dy, 520, 2, CYAN)
  const boxes = confirmBoxes()
  for (const [b, label] of [[boxes.yes, 'YES'], [boxes.no, 'NO']] as [PlayBox, string][]) {
    const by = b.y + dy
    rect(c, b.x, by, b.w, 2, CYAN); rect(c, b.x, by + b.h - 2, b.w, 2, CYAN); rect(c, b.x, by, 2, b.h, CYAN); rect(c, b.x + b.w - 2, by, 2, b.h, CYAN)
    drawText(c, label, b.x + b.w / 2, by + b.h / 2 + 6, SILF(narrow() ? 17 : 15), CYAN, 3, 'c')
  }
  if (narrow()) {
    // the phone panel: the buttons sit under the suggestion, the clock and the question under them
    timerBar(c, v.remain, v.total, dy + 52)
    stext(c, 'DID YOU MEAN THIS?', 640, 792 + dy, SILF(12, false), CYAN, 3, 'c')
    return
  }
  const m = fitSmall('DID YOU MEAN THIS?   ENTER OR Y = YES   ·   ESC OR N = NO, I MEANT MINE', 1200)
  stext(c, m.text, 640, 706 + dy, m.font, CYAN, m.ls, 'c')
  timerBar(c, v.remain, v.total, dy)
}

export function ask(c: Ctx, t: number, v: AskView, dy = 0): void {
  stext(c, v.category.toUpperCase(), 640, 570 + dy, SILF(12), [190, 202, 232], 3, 'c')
  promptLine(c, v.prompt, dy)
  if (v.confirm) { askConfirm(c, v, dy); return }
  const sh = v.shake > 0 ? Math.round(Math.sin(v.shake * 40) * 6 * v.shake) : 0
  const has = v.typed.length > 0
  const lc: RGB = v.valid ? OKG : v.message && !v.checking ? WARN : has || v.checking ? OFF : LINE
  rect(c, 380, 684 + dy, 520, 2, lc)
  if (!has) {
    stext(c, 'type your answer', 640, 674 + dy, PXF(30, 400), [112, 126, 172], 0, 'c')
    if (v.caret && !v.checking) rect(c, 640 - textWidth(PXF(30, 400), 'type your answer') / 2 - 10, 650 + dy, 3, 30, OFF)
  } else {
    let fs = 38
    while (fs > 22 && textWidth(PXF(fs, 500), v.typed) > 500) fs -= 2
    const col = v.valid ? lerpc(OFF, OKG, 0.5) : OFF
    stext(c, v.typed, 640 + sh, 676 + dy, PXF(fs, 500), col, 0, 'c')
    if (v.caret && !v.checking && !v.valid) rect(c, 640 + sh + textWidth(PXF(fs, 500), v.typed) / 2 + 4, 648 + dy, 3, 32, OFF)
  }
  if (v.checking) {
    const lab = 'CHECKING'
    const w = textWidth(SILF(12, false), lab, 3)
    stext(c, lab, 640 - 14, 706 + dy, SILF(12, false), SOFT, 3, 'c')
    for (let k = 0; k < 3; k++) {
      const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - k * 0.9))
      rect(c, 640 - 14 + w / 2 + 10 + k * 9, 698 + dy, 5, 5, lerpc([20, 28, 52], SOFT, a))
    }
  } else if (v.valid) stext(c, 'VALID', 640, 706 + dy, SILF(12), OKG, 3, 'c')
  else if (v.message) { const m = fitSmall(v.message.toUpperCase(), 1200); stext(c, m.text, 640, 706 + dy, m.font, WARN, m.ls, 'c') }
  else if (!has) stext(c, 'ENTER', 640, 706 + dy, SILF(11), [112, 126, 172], 3, 'c')
  timerBar(c, v.remain, v.total, dy)
}

export function timeUp(c: Ctx, v: AskView, dy = 0): void {
  stext(c, v.category.toUpperCase(), 640, 570 + dy, SILF(12), [190, 202, 232], 3, 'c')
  promptLine(c, v.prompt, dy)
  stext(c, 'TIME UP', 640, 676 + dy, PXF(38, 500), WARN, 0, 'c')
  stext(c, 'NO POINTS, NO SHRINK', 640, 706 + dy, SILF(12, false), SOFT, 3, 'c')
}

export function roll(c: Ctx, tl: Timeline, gems: Gems, t: number, r: Rec, dy = 0): void {
  stext(c, 'HOW RARE IS THIS ANSWER?', 640, 570 + dy, SILF(12, false), SOFT, 3, 'c')
  stext(c, r.answer, 640, 622 + dy, fitSize(r.answer, 44, 500, UIW - 40), OFF, 0, 'c')
  const p = tl.rollPos(r, t)
  const idx = Math.floor(p + 1e-6) % 6
  for (let k = 0; k < 6; k++) {
    const cx = 640 + (k - 2.5) * 70
    const on = k === idx
    const sz = on ? 46 : 30
    c.save()
    c.globalAlpha = on ? 1 : 0.4
    c.drawImage(gems.canvas(k, sz), Math.trunc(cx - sz / 2), Math.trunc(668 + dy - sz / 2))
    c.restore()
    if (on) rect(c, cx - 26, 668 + dy + 28, 52, 2, TIERS[k].edge)
  }
  stext(c, `${TIERS[idx].name} · ${TIERS[idx].points}`, 640, 716 + dy, SILF(13), TIERS[idx].fg, 3, 'c')
}

export function result(c: Ctx, gems: Gems, t: number, r: Rec, dy = 0): void {
  const tau = t - r.rev, ti = r.ti
  const tier = TIERS[ti]
  const n = Math.round(tier.points * easeOut((tau - 0.1) / 0.7))
  const lab = `${tier.name}   +${n}`
  const f = SILF(17)
  const w = textWidth(f, lab, 3)
  const gs = backOut((tau - 0.05) / 0.35)
  const sz = Math.max(4, Math.trunc(30 * gs))
  c.drawImage(gems.canvas(ti, sz), Math.trunc(640 - w / 2 - 22 - sz / 2), Math.trunc(570 + dy - 6 - sz / 2))
  stext(c, lab, 640 + 16, 577 + dy, f, tier.fg, 3, 'c')
  const a = easeOut(tau / 0.25)
  stext(c, r.answer, 640, 636 + dy + (1 - a) * 14, fitSize(r.answer, 54, 500, UIW - 40), OFF, 0, 'c')
  let desc = r.desc
  const fd = PXF(19, 400)
  const dmax = Math.min(700, UIW - 40)
  while (textWidth(fd, desc) > dmax && desc.length > 10) desc = desc.slice(0, -4).trimEnd() + '...'
  stext(c, desc, 640, 676 + dy, fd, SOFT, 0, 'c')
  if (r.gem) {
    const g = r.gem, ga = easeOut((tau - 0.9) / 0.4)
    const line = g.isNew ? `NEW GEM  ·  ${g.category.toUpperCase()}  ·  CABINET ${g.found} / ${g.total}` : `ALREADY IN YOUR CABINET  ·  ${g.found} / ${g.total}`
    const fitted = fitSmall(line, 1100)
    stext(c, fitted.text, 640, 706 + dy, fitted.font, lerpc([12, 18, 36], [214, 200, 255], ga), fitted.ls, 'c')
  }
}

// ------------------------------------------------------------------ lines after a landing: the "something is close" hint and the post-finale words
export interface LandingLine { main: string; small?: string; glow: number; rgb: RGB }

export function landingLines(c: Ctx, r: Rec, t: number, line: LandingLine): void {
  const t0 = r.fe + (r.post > 0 ? 0.35 : 0.25)
  const tau = t - t0
  const end = r.next - (r.i === 6 ? 0.2 : 0.3)
  if (tau < 0 || t > end) return
  const a = smooth(0, 0.5, tau) * (1 - smooth(end - 0.5, end, t))
  const pulse = Math.sin(Math.PI * clamp01(tau / 1.5)) * line.glow
  radialAdd(c, 640, 240, 520, line.rgb, 0.32 * pulse, 2)
  c.save()
  c.globalAlpha = a
  stext(c, line.main, 640, 236, PXF(r.post > 0 ? 36 : 40, 500), lerpc(OFF, line.rgb, 0.18), 0, 'c')
  if (line.small) stext(c, line.small, 640, 276, SILF(14, false), SOFT, 4, 'c')
  c.restore()
}

// ------------------------------------------------------------------ title screen
export interface PlayBox { x: number; y: number; w: number; h: number }

/** what the title screen says, decided by the game from what the server told it about today's daily */
export interface TitleView {
  /** the small line under the tagline: 'DAILY #12' or 'SOLO RUN' */
  label: string
  /** the big button */
  primary: string
  /** false = drawn dim (the daily is open somewhere else); pressing it only checks again */
  enabled: boolean
  /** the small button under it, or null */
  secondary: string | null
  /** one quiet line (streak, time to the next daily) */
  line: string | null
  /** one quieter line (the rule of the daily) */
  note: string | null
  /** show the MULTIPLAYER button */
  multi: boolean
  /** the yellow button of a genre ('FOR THE SINGAPOREANS :)'), or null */
  genre: string | null
}
/** the genre button's colour (the owner, 10 Dec 2026: "a different color button, I am thinking of yellow") */
export const GENRE_YELLOW: RGB = [255, 212, 64]
// the secondary and multiplayer buttons moved up 10 px on 10 Dec 2026 to make room for the genre button under them
export const TITLE_BOXES: { primary: PlayBox; secondary: PlayBox; multi: PlayBox; genre: PlayBox } = {
  primary: { x: 490, y: 422, w: 300, h: 56 },
  // 300 wide (as PLAY DAILY) since it became UNLIMITED SOLO RUN (the owner, 10 Dec 2026); it was 200 for SOLO RUN
  secondary: { x: 490, y: 516, w: 300, h: 40 },
  multi: { x: 540, y: 566, w: 200, h: 40 },
  genre: { x: 470, y: 616, w: 340, h: 40 },
}
export function introButtons(c: Ctx, t: number, exitT: number, pressedAt: number | null, now: number, wobble: number, v: TitleView): void {
  const out = smooth(5.15, 5.75, exitT)
  const a = smooth(2.4, 3.0, t) * (1 - out)
  if (a <= 0.01) return
  const dark: RGB = [12, 18, 36]
  const pressed = pressedAt !== null && now - pressedAt < 0.2
  const pul = pressedAt === null && v.enabled ? 1 + 0.04 * Math.sin(wobble * 7) : 1
  const b = TITLE_BOXES.primary
  const w = b.w * pul, h = b.h * pul
  const x = 640 - w / 2, y = b.y + b.h / 2 - h / 2
  const col = lerpc(dark, v.enabled ? OFF : FAINT, a)
  if (pressed) rect(c, x, y, w, h, [60, 70, 110])
  rect(c, x, y, w, 2, col); rect(c, x, y + h - 2, w, 2, col); rect(c, x, y, 2, h, col); rect(c, x + w - 2, y, 2, h, col)
  let fs = 20
  while (fs > 12 && textWidth(SILF(fs), v.primary, 4) > b.w - 40) fs--
  drawText(c, v.primary, 640, 458, SILF(fs), col, 4, 'c')
  if (pressedAt === null && v.enabled) drawText(c, 'PRESS ENTER', 640, 502, SILF(11), lerpc(dark, [112, 126, 172], a), 3, 'c')
  if (v.secondary) {
    const s = TITLE_BOXES.secondary
    const sc = lerpc(dark, SOFT, a * (pressedAt === null ? 1 : 0.5))
    rect(c, s.x, s.y, s.w, 2, sc); rect(c, s.x, s.y + s.h - 2, s.w, 2, sc); rect(c, s.x, s.y, 2, s.h, sc); rect(c, s.x + s.w - 2, s.y, 2, s.h, sc)
    let ss = 14
    while (ss > 10 && textWidth(SILF(ss), v.secondary, 3) > s.w - 24) ss--
    drawText(c, v.secondary, 640, s.y + 26, SILF(ss), sc, 3, 'c')
  }
  if (v.multi) {
    const m = TITLE_BOXES.multi
    const mc = lerpc(dark, SOFT, a * (pressedAt === null ? 1 : 0.5))
    rect(c, m.x, m.y, m.w, 2, mc); rect(c, m.x, m.y + m.h - 2, m.w, 2, mc); rect(c, m.x, m.y, 2, m.h, mc); rect(c, m.x + m.w - 2, m.y, 2, m.h, mc)
    drawText(c, 'MULTIPLAYER', 640, m.y + 26, SILF(14), mc, 3, 'c')
  }
  if (v.genre) {
    // yellow, with a faint yellow fill, so it reads as its own thing
    const g = TITLE_BOXES.genre
    const ga = a * (pressedAt === null ? 1 : 0.5)
    const gc = lerpc(dark, GENRE_YELLOW, ga)
    rect(c, g.x, g.y, g.w, g.h, lerpc(dark, [44, 38, 12], ga))
    rect(c, g.x, g.y, g.w, 2, gc); rect(c, g.x, g.y + g.h - 2, g.w, 2, gc); rect(c, g.x, g.y, 2, g.h, gc); rect(c, g.x + g.w - 2, g.y, 2, g.h, gc)
    let gs = 14
    while (gs > 10 && textWidth(SILF(gs), v.genre, 3) > g.w - 24) gs--
    drawText(c, v.genre, 640, g.y + 26, SILF(gs), gc, 3, 'c')
  }
  if (pressedAt === null && v.line) drawText(c, v.line, 640, 682, SILF(12, false), lerpc(dark, SOFT, a), 3, 'c')
  if (pressedAt === null && v.note) drawText(c, v.note, 640, 704, SILF(11, false), lerpc(dark, [112, 126, 172], a), 2, 'c')
}

// ------------------------------------------------------------------ report
export interface ReportButtons { share: PlayBox; again: PlayBox; home: PlayBox }
export const REPORT_BUTTONS: ReportButtons = {
  share: { x: 96, y: 650, w: 170, h: 50 },
  again: { x: 286, y: 650, w: 170, h: 50 },
  home: { x: 476, y: 650, w: 170, h: 50 },
}

/** the clickable band of row i of the report's list of answers (a Daily: it opens "everything that counted") */
export const reportRowBox = (i: number, hasExtraLine: boolean): PlayBox => ({ x: 80, y: (hasExtraLine ? 394 : 378) + i * 34 - 24, w: 540, h: 32 })

/** what the report shows besides the run itself */
export interface ReportExtras {
  /** a Daily: its rows open the list of every accepted answer; `hover` is the row under the mouse (-1 = none). null = the rows do nothing. */
  answers: null | { hover: number }
  /** the cabinet, for the gem line and the small gem beside a gem answer (null = no cabinet, nothing shown) */
  gem: null | { icon: HTMLCanvasElement; found: number; total: number }
  /** the second button: 'PLAY AGAIN' after a solo run, 'SOLO RUN' after the daily */
  againLabel: string
  /** daily runs only. `lines` is empty until the server has answered. */
  daily: null | { number: number; lines: string[]; streak: number; countdown: string; newReady: boolean }
}

export function report(c: Ctx, tr: number, recs: Rec[], data: ReportData, toast: number, extras: ReportExtras): void {
  const x = 96
  const a0 = easeOut(tr / 0.6)
  const dark: RGB = [12, 18, 36]
  const gold: RGB = [255, 200, 87]
  if (data.perfect) drawText(c, 'PERFECT RUN', x, 118, SILF(14), lerpc(dark, gold, a0), 6)
  stext(c, 'YOU SHRANK TO', x, 150, SILF(13, false), SOFT, 4)
  let fs = 100
  while (fs > 40 && textWidth(PXF(fs, 700), data.bigSize) > 640) fs -= 2
  stext(c, data.bigSize, x - (1 - a0) * 40, 246, PXF(fs, 700), OFF)
  stext(c, data.compare, x, 288, PXF(24, 400), SOFT)
  const sc = Math.round(data.total * easeOut((tr - 0.6) / 0.9))
  const stage = stageOfPoints(data.total)
  const place = stage.worldNo ? `world ${stage.worldNo} of ${N_WORLDS}` : 'unexplored'
  stext(c, `${sc} / ${MAX_POINTS_DISPLAY} points · ${place}`, x, 328, SILF(13, false), SOFT, 2)
  let top = 378
  if (data.extraLine) {
    const ea = easeOut((tr - 1.1) / 0.4)
    stext(c, data.extraLine, x, 354, SILF(13), lerpc(dark, AMBER, ea), 2)
    top = 394
  }
  recs.forEach((r, i) => {
    const ra = easeOut((tr - 0.9 - 0.22 * i) / 0.35)
    if (ra <= 0) return
    const ry_ = top + i * 34 + (1 - ra) * 12
    if (extras.answers) {
      // a row that opens: a faint band under the mouse and a small arrow at its end
      const hv = extras.answers.hover === i
      if (hv) rect(c, 80, ry_ - 24, 540, 32, lerpc(dark, [26, 34, 66], ra))
      const ac = lerpc(dark, hv ? OFF : [112, 126, 172], ra)
      for (let k = 0; k < 3; k++) rect(c, x + 504 + 2 * k, ry_ - 10 + 2 * k, 12 - 4 * k, 2, ac)
    }
    if (r.miss) {
      rect(c, x, ry_ - 14, 14, 14, lerpc(dark, [84, 98, 140], ra))
      stext(c, 'time ran out', x + 30, ry_, PXF(23, 500), lerpc(dark, FAINT, ra))
      stext(c, '0', x + 440, ry_, PXF(21, 600), lerpc(dark, FAINT, ra), 0, 'r')
      return
    }
    rect(c, x, ry_ - 14, 14, 14, lerpc(dark, TIERS[r.ti].edge, ra))
    // a long name is made smaller so it never runs into its points
    let nf = 23
    while (nf > 14 && textWidth(PXF(nf, 500), r.answer) > 360) nf--
    stext(c, r.answer, x + 30, ry_, PXF(nf, 500), lerpc(dark, OFF, ra))
    if (r.ti === GEM_TIER && extras.gem) {
      c.save()
      c.globalAlpha = ra
      c.drawImage(extras.gem.icon, Math.round(x + 456), Math.round(ry_ - 21))   // right of the points, so a long answer never runs into it
      c.restore()
    }
    stext(c, String(TIERS[r.ti].points), x + 440, ry_, PXF(21, 600), lerpc(dark, SOFT, ra), 0, 'r')
  })
  if (extras.gem && (data.gems > 0 || extras.gem.found > 0)) {
    const la = easeOut((tr - 2.0) / 0.5)
    const n = data.gems
    const txt = n > 0 ? `${n} GEM${n === 1 ? '' : 'S'} FOUND IN THIS DIVE  ·  CABINET ${extras.gem.found} / ${extras.gem.total}` : `CABINET ${extras.gem.found} / ${extras.gem.total}`
    stext(c, txt, x, 636, SILF(12, false), lerpc(dark, [214, 200, 255], la), 3)
  }
  if (extras.answers) stext(c, 'CLICK AN ANSWER (OR PRESS 1 TO 7) TO SEE EVERYTHING THAT COUNTED', x, 614, SILF(11, false), lerpc(dark, [150, 164, 204], easeOut((tr - 2.2) / 0.5)), 2)
  const ba = easeOut((tr - 2.6) / 0.5)
  if (ba > 0.01) {
    const col = lerpc(dark, OFF, ba)
    for (const [b, label] of [[REPORT_BUTTONS.share, toast > 0 ? 'COPIED' : 'SHARE'], [REPORT_BUTTONS.again, extras.againLabel], [REPORT_BUTTONS.home, 'HOME']] as [PlayBox, string][]) {
      rect(c, b.x, b.y, b.w, 2, col); rect(c, b.x, b.y + b.h - 2, b.w, 2, col); rect(c, b.x, b.y, 2, b.h, col); rect(c, b.x + b.w - 2, b.y, 2, b.h, col)
      let lf = label.length > 9 ? 14 : 16
      while (lf > 10 && textWidth(SILF(lf), label, 4) > b.w - 14) lf--
      drawText(c, label, b.x + b.w / 2, b.y + 31, SILF(lf), col, 4, 'c')
    }
  }
  if (extras.daily) dailyPanel(c, tr, extras.daily)
}

/** the daily's standing, bottom right: where this run ranks, the streak, and the time to the next daily */
function dailyPanel(c: Ctx, tr: number, d: NonNullable<ReportExtras['daily']>): void {
  const a = easeOut((tr - 1.4) / 0.6)
  if (a <= 0.01) return
  const dark: RGB = [12, 18, 36]
  const xr = 1190
  stext(c, `DAILY #${d.number}`, xr, 590, SILF(13), lerpc(dark, SOFT, a), 4, 'r')
  if (d.lines.length) {
    stext(c, d.lines[0], xr, 630, PXF(30, 600), lerpc(dark, OFF, a), 0, 'r')
    if (d.lines[1]) stext(c, d.lines[1], xr, 658, SILF(12, false), lerpc(dark, SOFT, a), 3, 'r')
  } else {
    stext(c, 'SAVING YOUR RESULT', xr, 630, SILF(13, false), lerpc(dark, SOFT, a), 3, 'r')
  }
  const tail = d.newReady ? 'A NEW DAILY IS READY. RELOAD TO PLAY' : `NEXT DAILY IN ${d.countdown}${d.streak > 0 ? `  ·  STREAK ${d.streak}` : ''}`
  stext(c, tail, xr, 690, SILF(12, false), lerpc(dark, d.newReady ? AMBER : SOFT, a), 3, 'r')
}

// ------------------------------------------------------------------ the report in the phone panel (layout.ts: 'tall' and 'side')
/**
 * The report as one column for the phone panel, drawn in block units from the panel's top left: the size, the comparison and the points, then
 * the seven answers (or, after a match, everybody's standing with their seven squares), then SHARE / AGAIN / HOME in one row and the Daily's line.
 * The same measurements give the boxes a finger can press (`reportPanelGeo`), so the drawing and the pressing never disagree.
 */
export interface PanelReportGeo {
  m: number
  /** the answer rows (or the standings rows), in order */
  rows: PlayBox[]
  /** after a match: the seven squares of each standings row, [question, box] */
  squares: [number, PlayBox][]
  share: PlayBox
  again: PlayBox
  home: PlayBox
  /** baseline of the line between the list and the buttons, and of the Daily's lines under the buttons */
  hintY: number
  dailyY: number
  /** the whole column's height (block units) */
  height: number
}
export function reportPanelGeo(bw: number, nRows: number, extra: boolean, standings: number): PanelReportGeo {
  const m = 28
  let y = extra ? 190 : 170
  if (standings > 0) y += 30                                   // "YOU FINISHED 1ST"
  const rows: PlayBox[] = [], squares: [number, PlayBox][] = []
  const rowH = standings > 0 ? 56 : 36
  const n = standings > 0 ? standings : nRows
  for (let i = 0; i < n; i++) {
    const top = y + i * rowH
    rows.push({ x: m - 8, y: top, w: bw - 2 * m + 16, h: rowH - 2 })
    if (standings > 0) for (let q = 0; q < 7; q++) squares.push([q, { x: m + 44 + q * 24 - 4, y: top + 32 - 4, w: 22, h: 22 }])
  }
  const listEnd = y + n * rowH
  const hintY = listEnd + 24
  const by = listEnd + 40, bh = 52, gap = 12
  const w = (bw - 2 * m - 2 * gap) / 3
  const share = { x: m, y: by, w, h: bh }, again = { x: m + w + gap, y: by, w, h: bh }, home = { x: m + 2 * (w + gap), y: by, w, h: bh }
  const dailyY = by + bh + 30
  return { m, rows, squares, share, again, home, hintY, dailyY, height: dailyY + 40 }
}

export interface PanelStandings { rows: { rank: number; name: string; total: number; me: boolean; items: { miss: boolean; tier: number | null }[] }[]; headline: string }

export function reportPanel(c: Ctx, bw: number, tr: number, recs: Rec[], data: ReportData, toast: number, extras: ReportExtras, st: PanelStandings | null): void {
  const geo = reportPanelGeo(bw, recs.length, !!data.extraLine, st ? st.rows.length : 0)
  const { m } = geo
  const a0 = easeOut(tr / 0.6)
  const dark: RGB = [12, 18, 36]
  const gold: RGB = [255, 200, 87]
  const right = bw - m
  stext(c, data.perfect ? 'PERFECT RUN · YOU SHRANK TO' : 'YOU SHRANK TO', m, 36, SILF(12, !!data.perfect), data.perfect ? lerpc(dark, gold, a0) : SOFT, 4)
  let fs = 72
  while (fs > 32 && textWidth(PXF(fs, 700), data.bigSize) > bw - 2 * m) fs -= 2
  stext(c, data.bigSize, m - (1 - a0) * 30, 100, PXF(fs, 700), OFF)
  let cmp = data.compare
  const fc = PXF(21, 400)
  while (textWidth(fc, cmp) > bw - 2 * m && cmp.length > 10) cmp = cmp.slice(0, -4).trimEnd() + '...'
  stext(c, cmp, m, 132, fc, SOFT)
  const sc = Math.round(data.total * easeOut((tr - 0.6) / 0.9))
  const stage = stageOfPoints(data.total)
  const place = stage.worldNo ? `world ${stage.worldNo} of ${N_WORLDS}` : 'unexplored'
  const pts = fitSmall(`${sc} / ${MAX_POINTS_DISPLAY} points · ${place}`.toUpperCase(), bw - 2 * m)
  stext(c, pts.text, m, 160, pts.font, SOFT, pts.ls)
  if (data.extraLine) {
    const ea = easeOut((tr - 1.1) / 0.4)
    const ex = fitSmall(data.extraLine, bw - 2 * m)
    stext(c, ex.text, m, 182, ex.font, lerpc(dark, AMBER, ea), ex.ls)
  }
  if (st) {
    // after a match: where this player finished, then everybody's row with their seven squares (a square opens everything that counted)
    const ha = clamp01((tr - 0.9) / 0.6)
    const top = (data.extraLine ? 190 : 170) + 20
    stext(c, st.headline, m, top, PXF(24, 600), lerpc(dark, st.headline.includes(' 1ST') ? AMBER : OFF, ha))
    st.rows.forEach((s, k) => {
      const ra = clamp01((tr - 1.1 - 0.18 * k) / 0.35)
      if (ra <= 0) return
      const b = geo.rows[k]
      const col = lerpc(dark, s.me ? CYAN : OFF, ra)
      stext(c, String(s.rank), m, b.y + 24, PXF(30, 700), lerpc(dark, s.rank === 1 ? AMBER : SOFT, ra))
      let name = s.name
      const f = PXF(22, 600)
      while (name.length > 3 && textWidth(f, name) > bw - 2 * m - 140) name = name.slice(0, -2) + '…'
      stext(c, name, m + 44, b.y + 22, f, col)
      stext(c, String(s.total), right, b.y + 22, PXF(24, 700), col, 0, 'r')
      s.items.forEach((it, i) => {
        const [, q] = geo.squares[k * 7 + i]
        rect(c, q.x + 4, q.y + 4, 14, 14, it.miss || it.tier === null ? lerpc(dark, [60, 70, 100], ra) : lerpc(dark, TIERS[it.tier].edge, ra))
      })
    })
  } else {
    recs.forEach((r, i) => {
      const ra = easeOut((tr - 0.9 - 0.22 * i) / 0.35)
      if (ra <= 0) return
      const b = geo.rows[i]
      const base = b.y + 25 + (1 - ra) * 10
      if (extras.answers) {
        const hv = extras.answers.hover === i
        if (hv) rect(c, b.x, b.y, b.w, b.h, lerpc(dark, [26, 34, 66], ra))
        const ac = lerpc(dark, hv ? OFF : [112, 126, 172], ra)
        for (let k = 0; k < 3; k++) rect(c, right - 12 + 2 * k, base - 10 + 2 * k, 12 - 4 * k, 2, ac)
      }
      const xs = right - (extras.answers ? 30 : 0)
      if (r.miss) {
        rect(c, m, base - 15, 15, 15, lerpc(dark, [84, 98, 140], ra))
        stext(c, 'time ran out', m + 30, base, PXF(24, 500), lerpc(dark, FAINT, ra))
        stext(c, '0', xs, base, PXF(22, 600), lerpc(dark, FAINT, ra), 0, 'r')
        return
      }
      rect(c, m, base - 15, 15, 15, lerpc(dark, TIERS[r.ti].edge, ra))
      let nf = 24
      while (nf > 15 && textWidth(PXF(nf, 500), r.answer) > xs - m - 110) nf--
      let name = r.answer
      while (name.length > 3 && textWidth(PXF(nf, 500), name) > xs - m - 110) name = name.slice(0, -2) + '…'
      stext(c, name, m + 30, base, PXF(nf, 500), lerpc(dark, OFF, ra))
      if (r.ti === GEM_TIER && extras.gem) {
        c.save()
        c.globalAlpha = ra
        c.drawImage(extras.gem.icon, Math.round(xs - 78), Math.round(base - 21))
        c.restore()
      }
      stext(c, String(TIERS[r.ti].points), xs, base, PXF(22, 600), lerpc(dark, SOFT, ra), 0, 'r')
    })
  }
  // one quiet line between the list and the buttons: tap an answer, or the gems of this dive
  const la = easeOut((tr - 2.2) / 0.5)
  if (extras.answers) {
    const h = fitSmall(st ? 'TAP A SQUARE TO SEE EVERYTHING THAT COUNTED' : 'TAP AN ANSWER TO SEE EVERYTHING THAT COUNTED', bw - 2 * m)
    stext(c, h.text, m, geo.hintY, h.font, lerpc(dark, [150, 164, 204], la), h.ls)
  } else if (extras.gem && data.gems > 0) {
    const h = fitSmall(`${data.gems} GEM${data.gems === 1 ? '' : 'S'} FOUND IN THIS DIVE · CABINET ${extras.gem.found} / ${extras.gem.total}`, bw - 2 * m)
    stext(c, h.text, m, geo.hintY, h.font, lerpc(dark, [214, 200, 255], la), h.ls)
  }
  const ba = easeOut((tr - 2.6) / 0.5)
  if (ba > 0.01) {
    const col = lerpc(dark, OFF, ba)
    const again = extras.againLabel === 'PLAY AGAIN' ? 'AGAIN' : extras.againLabel === 'BACK TO ROOM' ? 'ROOM' : extras.againLabel
    for (const [b, label] of [[geo.share, toast > 0 ? 'COPIED' : 'SHARE'], [geo.again, again], [geo.home, 'HOME']] as [PlayBox, string][]) {
      rect(c, b.x, b.y, b.w, 2, col); rect(c, b.x, b.y + b.h - 2, b.w, 2, col); rect(c, b.x, b.y, 2, b.h, col); rect(c, b.x + b.w - 2, b.y, 2, b.h, col)
      let lf = 16
      while (lf > 10 && textWidth(SILF(lf), label, 3) > b.w - 14) lf--
      drawText(c, label, b.x + b.w / 2, b.y + b.h / 2 + 6, SILF(lf), col, 3, 'c')
    }
  }
  if (extras.daily) {
    const d = extras.daily
    const da = easeOut((tr - 1.4) / 0.6)
    const first = d.lines.length ? `DAILY #${d.number} · ${d.lines.join(' · ')}` : `DAILY #${d.number} · SAVING YOUR RESULT`
    const l1 = fitSmall(first.toUpperCase(), bw - 2 * m)
    stext(c, l1.text, m, geo.dailyY, l1.font, lerpc(dark, SOFT, da), l1.ls)
    const tail = d.newReady ? 'A NEW DAILY IS READY. RELOAD TO PLAY' : `NEXT DAILY IN ${d.countdown}${d.streak > 0 ? ' · STREAK ' + d.streak : ''}`
    const l2 = fitSmall(tail, bw - 2 * m)
    stext(c, l2.text, m, geo.dailyY + 22, l2.font, lerpc(dark, d.newReady ? AMBER : SOFT, da), l2.ls)
  }
}

export const lerpN = lerp
void backOut; void easeInOut; void ck; void rgb; void H
export type { RunRecord }
