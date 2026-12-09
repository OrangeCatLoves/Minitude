/**
 * The gem cabinet: every gem (SINGULARITY answer) a player has found, kept on their own device (there are no accounts, so the server
 * never sees it). Pure maths: the browser reads and writes the storage, like the logbook.
 *
 * A found gem stores what the player was shown when they found it (the question's category and prompt, the answer and its one-line
 * description). Slots that are not found yet are only counted, never described: the prompts of questions are not sent to the browser
 * before their question starts, so the cabinet knows only how many gems each category holds.
 */

import { isGenreCategory } from './genres'

export interface GemEntry {
  /** the question's id: one gem per question, so this is also the gem's id */
  id: string
  category: string
  prompt: string
  answer: string
  /** one line about the answer */
  desc: string
  /** the UTC day it was found, YYYY-MM-DD */
  day: string
}

export interface Cabinet {
  /** in the order they were found */
  gems: GemEntry[]
}

/** what the server says about the cabinet as a whole (no prompts, no answers) */
export interface GemSummary {
  total: number
  categories: { name: string; total: number }[]
  /**
   * the questions that are no longer played (the bank was cut to the General questions on 9 Dec 2026): a gem found on one of them stays
   * in the cabinet, on a shelf of its own, but no longer counts toward the total (the owner's choice, 5 Dec 2026). Ids only: these
   * questions are not asked any more, so nothing about a question still in play is given away.
   */
  retired?: string[]
  /** the gems of each genre (For Singaporeans :): a shelf of their own, not counted with the General gems (10 Dec 2026) */
  genres?: { name: string; total: number }[]
}

/** the shelf of the gems of questions no longer played */
export const RETIRED_SHELF = 'Retired questions'

const isGenreGem = (g: GemEntry, summary: GemSummary | null): boolean => isGenreCategory(g.category) || !!summary?.genres?.some((x) => x.name === g.category)

/**
 * The gems that count (the cabinet's total, the gem achievements): those of General questions still played. A gem of a retired question
 * (once the server has listed them) and a gem of a genre (its own shelf) are left out.
 */
export function currentGems(cab: Cabinet, summary: GemSummary | null): GemEntry[] {
  const retired = new Set(summary?.retired ?? [])
  return cab.gems.filter((g) => !retired.has(g.id) && !isGenreGem(g, summary))
}

/** a genre's shelf: how many of its gems the cabinet holds, and how many it has in all (as far as the browser knows) */
export function genreShelf(cab: Cabinet, summary: GemSummary | null, category: string): { found: number; total: number } {
  const retired = new Set(summary?.retired ?? [])
  const found = cab.gems.filter((g) => g.category === category && !retired.has(g.id)).length
  return { found, total: Math.max(found, summary?.genres?.find((x) => x.name === category)?.total ?? 0) }
}

export const emptyCabinet = (): Cabinet => ({ gems: [] })

/** more than any bank will ever have; a damaged or hand-edited store cannot grow without limit */
export const CABINET_MAX = 2000

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const str = (x: unknown, max: number): string | null => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null)

/** a gem found just now. `isNew` is false when the gem was already in the cabinet (the same question's gem found again). Returns a new cabinet. */
export function addGem(cab: Cabinet, e: GemEntry): { cabinet: Cabinet; isNew: boolean } {
  if (cab.gems.some((g) => g.id === e.id) || cab.gems.length >= CABINET_MAX) return { cabinet: cab, isNew: false }
  return { cabinet: { gems: [...cab.gems, e] }, isNew: true }
}

export const hasGem = (cab: Cabinet, id: string): boolean => cab.gems.some((g) => g.id === id)

/** Reads what storage gave back. Storage can hold anything (an old version, a hand edit), so nothing is trusted: bad entries are dropped. */
export function parseCabinet(raw: string | null | undefined): Cabinet {
  if (!raw) return emptyCabinet()
  let v: unknown
  try { v = JSON.parse(raw) } catch { return emptyCabinet() }
  if (!v || typeof v !== 'object' || !Array.isArray((v as { gems?: unknown }).gems)) return emptyCabinet()
  const seen = new Set<string>()
  const gems: GemEntry[] = []
  for (const x of (v as { gems: unknown[] }).gems) {
    if (!x || typeof x !== 'object') continue
    const o = x as Record<string, unknown>
    const id = str(o.id, 80), category = str(o.category, 60), prompt = str(o.prompt, 240), answer = str(o.answer, 160)
    if (!id || !category || !prompt || !answer || seen.has(id)) continue
    const desc = typeof o.desc === 'string' ? o.desc.trim().slice(0, 400) : ''
    const day = typeof o.day === 'string' && DAY_RE.test(o.day) && !Number.isNaN(Date.parse(o.day)) ? o.day : ''
    seen.add(id)
    gems.push({ id, category, prompt, answer, desc, day })
    if (gems.length >= CABINET_MAX) break
  }
  return { gems }
}

export const serializeCabinet = (cab: Cabinet): string => JSON.stringify(cab)

export interface CabinetCategory {
  name: string
  /** gems this category holds in all */
  total: number
  /** found, in the order they were found */
  found: GemEntry[]
  /** how many are still hidden (never below 0, even if the summary is out of date) */
  locked: number
}
export interface CabinetView {
  /** gems found that still count (retired ones left out) */
  found: number
  total: number
  /** the categories, then each genre's shelf, then the RETIRED_SHELF when the cabinet holds gems of retired questions */
  categories: CabinetCategory[]
  /** gems of retired questions */
  retired: number
  /** the names of the genre shelves among `categories` */
  genres: string[]
}

/** The cabinet laid out by category. A found gem whose category the summary does not list (an older or newer bank) gets a category of its own, so nothing is lost. */
export function cabinetView(cab: Cabinet, summary: GemSummary | null): CabinetView {
  const cats: CabinetCategory[] = (summary?.categories ?? []).map((c) => ({ name: c.name, total: c.total, found: [], locked: c.total }))
  const by = new Map(cats.map((c) => [c.name, c]))
  const current = currentGems(cab, summary)
  const retiredIds = new Set(summary?.retired ?? [])
  const old = cab.gems.filter((g) => retiredIds.has(g.id))
  for (const g of current) {
    let c = by.get(g.category)
    if (!c) { c = { name: g.category, total: 0, found: [], locked: 0 }; by.set(g.category, c); cats.push(c) }
    c.found.push(g)
  }
  for (const c of cats) { c.total = Math.max(c.total, c.found.length); c.locked = Math.max(0, c.total - c.found.length) }
  // the genres: listed by the server, or met in the cabinet
  const genreNames = [...(summary?.genres ?? []).map((x) => x.name)]
  for (const g of cab.gems) if (!retiredIds.has(g.id) && isGenreGem(g, summary) && !genreNames.includes(g.category)) genreNames.push(g.category)
  for (const name of genreNames) {
    const found = cab.gems.filter((g) => g.category === name && !retiredIds.has(g.id))
    const total = Math.max(found.length, summary?.genres?.find((x) => x.name === name)?.total ?? 0)
    cats.push({ name, total, found, locked: total - found.length })
  }
  if (old.length) cats.push({ name: RETIRED_SHELF, total: old.length, found: old, locked: 0 })
  return { found: current.length, total: Math.max(summary?.total ?? 0, current.length), categories: cats, retired: old.length, genres: genreNames }
}
