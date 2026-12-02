/**
 * Where the game sits on the screen (the owner's drafts of 2 Dec 2026, drafts/draft-portrait):
 *
 *  - 'wide'  : today's layout. The 1280 x 720 picture fills the window, the text is drawn on it. Every computer and every window that is
 *              not much taller or much wider than the picture (tablets held sideways, ordinary browser windows).
 *  - 'tall'  : a touch screen held upright. A thin strip at the top for the corner buttons, then the picture whole at the full width, then a
 *              panel under it for every text part of the game (title, question, answer box, reveal, report, lobby, players).
 *  - 'side'  : a touch screen much wider than the picture (a phone held sideways, especially in Safari, whose bars take a third of the
 *              height). The picture whole on the left at the full height, the panel in the column on the right.
 *
 * Everything is measured in two units: CSS pixels (what the browser lays out) and canvas units (the canvas's own pixels). The picture is always
 * 1280 x 720 canvas units, so the scene code does not change; the canvas around it grows to the window's shape. The panel draws its text in
 * "block units" (the same sizes the text has in the 1280 x 720 layout) scaled by `s`, so that text comes out at a size made for a phone.
 * Pure maths, no DOM: the game measures the window and asks this module.
 */
export type LayoutMode = 'wide' | 'tall' | 'side'
export interface Box { x: number; y: number; w: number; h: number }

export interface Layout {
  mode: LayoutMode
  /** the canvas's own size (its width and height attributes) */
  cw: number
  ch: number
  /** the CSS size of the canvas */
  cssW: number
  cssH: number
  /** CSS pixels per canvas unit */
  k: number
  /** where the 1280 x 720 picture goes on the canvas (canvas units; drawn scaled when it is smaller than 1280 wide) */
  pic: Box
  /** the panel for the text parts (canvas units), null in 'wide' */
  panel: Box | null
  /** block units -> canvas units inside the panel */
  s: number
  /** 'tall': height of the strip above the picture for the corner buttons (canvas units); 0 otherwise */
  strip: number
}

/** the picture's own size in canvas units: the scene code draws into exactly this */
export const PIC_W = 1280
export const PIC_H = 720
/** a touch screen held sideways whose free space is at least this much wider than tall gets the side panel */
export const SIDE_MIN_ASPECT = 1.85
/** CSS pixels for the strip of corner buttons above the picture on an upright screen */
export const TALL_STRIP_CSS = 40
/** the text size aimed for, as CSS pixels per block unit: 0.62 upright (a 34-unit question is 21 px), 0.5 sideways (17 px) */
export const TALL_K = 0.62
export const SIDE_K = 0.5
/** sideways: the narrowest the column may be (CSS pixels); the picture gives way when there is less room */
export const SIDE_MIN_PANEL_CSS = 230

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v))

/** which layout a free area of `w` x `h` CSS pixels gets; `touch` = the main pointer is a finger (pointer: coarse) */
export function modeFor(w: number, h: number, touch: boolean): LayoutMode {
  if (!touch || w <= 0 || h <= 0) return 'wide'
  if (w < h) return 'tall'
  if (w / h >= SIDE_MIN_ASPECT) return 'side'
  return 'wide'
}

/** the whole layout for a free area of `w` x `h` CSS pixels */
export function layoutFor(w: number, h: number, touch: boolean, force?: LayoutMode): Layout {
  const mode = force ?? modeFor(w, h, touch)
  if (mode === 'tall') {
    const k = w / PIC_W
    const strip = Math.round(TALL_STRIP_CSS / k)
    const ch = Math.max(Math.round(h / k), strip + PIC_H + 200)
    return { mode, cw: PIC_W, ch, cssW: w, cssH: ch * k, k, pic: { x: 0, y: strip, w: PIC_W, h: PIC_H }, panel: { x: 0, y: strip + PIC_H, w: PIC_W, h: ch - strip - PIC_H }, s: clamp(TALL_K / k, 0.9, 2.6), strip }
  }
  if (mode === 'side') {
    // the picture fills the height unless that leaves the column too narrow; then it gives way and sits in the middle of the height
    let picCssW = (h * 16) / 9
    if (w - picCssW < SIDE_MIN_PANEL_CSS) picCssW = Math.max(w * 0.45, w - SIDE_MIN_PANEL_CSS)
    const k = picCssW / PIC_W
    const cw = Math.round(w / k), ch = Math.round(h / k)
    const picH = PIC_H
    const pic = { x: 0, y: Math.max(0, Math.round((ch - picH) / 2)), w: PIC_W, h: picH }
    return { mode, cw, ch, cssW: cw * k, cssH: ch * k, k, pic, panel: { x: PIC_W, y: 0, w: cw - PIC_W, h: ch }, s: clamp(SIDE_K / k, 0.8, 2.2), strip: 0 }
  }
  // today's: the picture fits the area, keeping its shape
  const cssW = Math.min(w, (h * 16) / 9)
  return { mode: 'wide', cw: PIC_W, ch: PIC_H, cssW, cssH: (cssW * 9) / 16, k: cssW / PIC_W, pic: { x: 0, y: 0, w: PIC_W, h: PIC_H }, panel: null, s: 1, strip: 0 }
}

/** the panel's size in block units (what the text inside it may use) */
export function panelBlocks(L: Layout): { bw: number; bh: number } {
  return L.panel ? { bw: L.panel.w / L.s, bh: L.panel.h / L.s } : { bw: PIC_W, bh: PIC_H }
}

/**
 * A piece of the old 1280 x 720 layout drawn inside the panel: it is moved so that its point (ax, ay) lands at block point (bx, by) of the
 * panel, scaled by `s`. `apply` sets it on a 2D context that draws in panel canvas units; `toBlock` turns a canvas point back into the piece's
 * own coordinates (for its buttons).
 */
export interface Piece { tx: number; ty: number; sc: number }
export function piece(L: Layout, ax: number, ay: number, bx: number, by: number, sc = L.s): Piece {
  return { tx: bx * L.s - ax * sc, ty: by * L.s - ay * sc, sc }
}
/** a point on the canvas (canvas units) -> the same point in a piece's own coordinates, or null when it is not in the panel */
export function toPiece(L: Layout, p: { x: number; y: number }, pc: Piece): { x: number; y: number } | null {
  if (!L.panel) return null
  const x = p.x - L.panel.x, y = p.y - L.panel.y
  if (x < 0 || y < 0 || x > L.panel.w || y > L.panel.h) return null
  return { x: (x - pc.tx) / pc.sc, y: (y - pc.ty) / pc.sc }
}
/** a point on the canvas -> the picture's own 1280 x 720 coordinates, or null when it is outside the picture */
export function toPic(L: Layout, p: { x: number; y: number }): { x: number; y: number } | null {
  const k = L.pic.w / PIC_W
  const x = (p.x - L.pic.x) / k, y = (p.y - L.pic.y) / k
  if (x < 0 || y < 0 || x > PIC_W || y > PIC_H) return null
  return { x, y }
}
