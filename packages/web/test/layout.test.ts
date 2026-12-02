import { describe, expect, it } from 'vitest'
import { layoutFor, modeFor, panelBlocks, piece, toPic, toPiece, PIC_H, PIC_W, SIDE_MIN_PANEL_CSS } from '../src/layout'

describe('which layout a screen gets (the owner\'s drafts, 2 Dec 2026)', () => {
  it('a computer always keeps today\'s layout, whatever the window', () => {
    for (const [w, h] of [[1280, 720], [390, 844], [2560, 900], [800, 1200]]) expect(modeFor(w, h, false)).toBe('wide')
  })
  it('a touch screen held upright gets the upright layout (phones and tablets)', () => {
    expect(modeFor(402, 740, true)).toBe('tall')
    expect(modeFor(820, 1100, true)).toBe('tall')
  })
  it('a phone held sideways gets the side column; a tablet held sideways keeps today\'s layout', () => {
    expect(modeFor(874, 270, true)).toBe('side')       // iPhone 16 Pro in Safari, both bars showing
    expect(modeFor(750, 381, true)).toBe('side')       // the same phone from the home screen
    expect(modeFor(1180, 790, true)).toBe('wide')      // an iPad on its side
  })
})

describe('the upright layout', () => {
  const L = layoutFor(402, 740, true)
  it('keeps the picture whole at the full width, under a strip for the corner buttons', () => {
    expect(L.mode).toBe('tall')
    expect(L.pic).toEqual({ x: 0, y: L.strip, w: PIC_W, h: PIC_H })
    expect(L.strip * L.k).toBeCloseTo(40, 0)
    expect(L.cssW).toBe(402)
    expect(L.pic.w * L.k).toBeCloseTo(402, 5)
  })
  it('gives the rest of the height to the panel, and text there comes out at a phone size', () => {
    expect(L.panel!.y).toBe(L.strip + PIC_H)
    expect(L.panel!.y + L.panel!.h).toBe(L.ch)
    expect(L.ch * L.k).toBeCloseTo(740, -1)
    expect(34 * L.s * L.k).toBeCloseTo(21, 0)            // the question: 34 block units -> about 21 CSS px
    const { bw, bh } = panelBlocks(L)
    expect(bw).toBeGreaterThan(600)                     // room for the 600-unit centre column the text was drawn in
    expect(bh).toBeGreaterThan(500)
  })
})

describe('the side layout', () => {
  it('in Safari: the picture fills the height on the left, the column takes the rest', () => {
    const L = layoutFor(874, 270, true)
    expect(L.mode).toBe('side')
    expect(L.pic.x).toBe(0)
    expect(L.pic.h * L.k).toBeCloseTo(270, 0)
    expect(L.panel!.x).toBe(PIC_W)
    expect(L.panel!.w * L.k).toBeCloseTo(874 - 480, -1)
    expect(34 * L.s * L.k).toBeCloseTo(17, 0)
  })
  it('from the home screen: the picture gives way so the column is never narrower than its minimum', () => {
    const L = layoutFor(750, 381, true)
    expect(L.panel!.w * L.k).toBeGreaterThanOrEqual(SIDE_MIN_PANEL_CSS - 1)
    expect(L.pic.y).toBeGreaterThan(0)                  // the picture sits in the middle of the height
    expect(L.ch * L.k).toBeCloseTo(381, 0)
  })
})

describe('today\'s layout is unchanged', () => {
  it('the picture fits the area, 16:9, no panel', () => {
    const L = layoutFor(1600, 900, false)
    expect(L).toMatchObject({ mode: 'wide', cw: 1280, ch: 720, panel: null, cssW: 1600, cssH: 900 })
    expect(layoutFor(1600, 1200, false).cssH).toBe(900)
  })
})

describe('mapping a touch back', () => {
  const L = layoutFor(402, 740, true)
  it('a point on the picture -> the picture\'s own coordinates', () => {
    expect(toPic(L, { x: 640, y: L.strip + 360 })).toEqual({ x: 640, y: 360 })
    expect(toPic(L, { x: 640, y: L.strip + PIC_H + 5 })).toBeNull()
  })
  it('a point in the panel -> the drawn piece\'s own coordinates, the inverse of where it was drawn', () => {
    const pc = piece(L, 640, 422, 300, 40)               // the title's big button drawn so (640, 422) lands at block (300, 40)
    const canvas = { x: L.panel!.x + 300 * L.s, y: L.panel!.y + 40 * L.s }
    const back = toPiece(L, canvas, pc)!
    expect(back.x).toBeCloseTo(640, 5)
    expect(back.y).toBeCloseTo(422, 5)
    expect(toPiece(L, { x: 10, y: 10 }, pc)).toBeNull() // the strip is not the panel
  })
})
