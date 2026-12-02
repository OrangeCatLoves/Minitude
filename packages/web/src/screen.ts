/**
 * The page around the canvas in the phone layouts (layout.ts; the owner's drafts of 2 Dec 2026): how much room there is, where the small HTML
 * buttons go, and full screen.
 *
 *  - measure(): the free area for the game in CSS pixels: the #stage box (which already leaves room for an ad) minus the safe areas (the
 *    notch, the home bar). The layout is chosen from it; `html[data-layout]` then gives #stage those safe areas as padding (index.html).
 *  - placeChrome(): SOUND, the gem cabinet, the page links, FULL SCREEN and the iPhone tip, at the spots the game gives (CSS of today's layout
 *    when it gives none).
 *  - Full screen: a FULL SCREEN button where the browser allows it (Android, computers); an iPhone cannot make a page full screen, so on an
 *    iPhone in Safari held sideways a one-line tip explains "Add to Home Screen" instead (the owner's choice: always shown there). The game added
 *    to the home screen opens without Safari's bars (manifest.webmanifest and the apple-mobile-web-app tags in index.html).
 */
import { layoutFor, type Layout } from './layout'

/** the safe-area insets, read from a hidden probe that has them as padding */
function insets(): { t: number; r: number; b: number; l: number } {
  let probe = document.getElementById('safe-probe')
  if (!probe) {
    probe = document.createElement('div')
    probe.id = 'safe-probe'
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'
    document.body.append(probe)
  }
  const cs = getComputedStyle(probe)
  return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 }
}

/** the main pointer is a finger */
export const isTouch = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

/** the layout for the window as it is now; `?layout=tall|side|wide` forces one (for tests and for looking at it on a computer) */
export function measure(stage: HTMLElement): Layout {
  const r = stage.getBoundingClientRect()
  const i = insets()
  const w = Math.max(0, r.width - i.l - i.r), h = Math.max(0, r.height - i.t - i.b)
  const q = new URLSearchParams(location.search).get('layout')
  const force = q === 'tall' || q === 'side' || q === 'wide' ? q : undefined
  return layoutFor(w, h, isTouch() || !!force, force)
}

/** running as an app from the home screen (no browser bars) */
export const isStandalone = (): boolean =>
  (typeof matchMedia === 'function' && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches)) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true
/** the browser can make the page full screen (not an iPhone: Safari on an iPhone has no full screen for pages) */
export const canFullscreen = (): boolean => !!document.fullscreenEnabled && !isStandalone()
/** an iPhone, in Safari (not already added to the home screen) */
export const isIphoneBrowser = (): boolean => /iPhone|iPod/.test(navigator.userAgent) && !isStandalone()

export interface ChromeSpots {
  mute: { x: number; y: number }
  cab: { x: number; y: number; right?: boolean }
  links: { x: number; y: number; w: number } | null
  fs: { x: number; y: number; center?: boolean }
  tip: { x: number; y: number; w: number } | null
}

const place = (el: HTMLElement | null, x: number, y: number, right = false): void => {
  if (!el) return
  el.style.top = `${Math.round(y)}px`
  if (right) { el.style.left = 'auto'; el.style.right = `${Math.round(window.innerWidth - x)}px` } else { el.style.left = `${Math.round(x)}px`; el.style.right = 'auto' }
}
const clear = (el: HTMLElement | null): void => { if (el) { el.style.top = ''; el.style.left = ''; el.style.right = ''; el.style.width = ''; el.style.justifyContent = '' } }

let lastKey = ''
/** puts the small HTML buttons where the game says (null = today's layout: the page's own CSS) */
export function placeChrome(spots: ChromeSpots | null, onTitle: boolean): void {
  const key = JSON.stringify(spots) + onTitle
  if (key === lastKey) return
  lastKey = key
  const mute = document.getElementById('mute'), cab = document.getElementById('cabbtn'), links = document.getElementById('pagelinks')
  const fs = document.getElementById('fsbtn'), tip = document.getElementById('fstip')
  if (fs) fs.hidden = !(onTitle && canFullscreen())
  if (tip) tip.hidden = !(onTitle && spots?.tip && isIphoneBrowser())
  if (!spots) {
    for (const el of [mute, cab, links, fs]) clear(el)
    if (fs) fs.style.transform = ''
    return
  }
  place(mute, spots.mute.x, spots.mute.y)
  place(cab, spots.cab.x, spots.cab.y, !!spots.cab.right)
  // FULL SCREEN: upright it sits in the middle of the strip; sideways at the picture's top left corner
  if (fs) { place(fs, spots.fs.x, spots.fs.y); fs.style.transform = spots.fs.center ? 'translateX(-50%)' : '' }
  if (links) {
    if (spots.links) { place(links, spots.links.x, spots.links.y); links.style.width = `${Math.round(spots.links.w)}px`; links.style.justifyContent = 'center' }
    else clear(links)
  }
  if (tip && spots.tip) { place(tip, spots.tip.x, spots.tip.y); tip.style.width = `${Math.round(spots.tip.w)}px` }
}

/** the FULL SCREEN button: in and out of full screen; it hides itself while the page is full screen */
export function bindFullscreen(): void {
  const fs = document.getElementById('fsbtn')
  if (!fs) return
  fs.addEventListener('click', (e) => {
    e.stopPropagation()
    const el = document.documentElement
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    else void el.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined)
  })
  document.addEventListener('fullscreenchange', () => { fs.textContent = document.fullscreenElement ? '⤡ EXIT FULL SCREEN' : '⤢ FULL SCREEN'; lastKey = '' })
}
