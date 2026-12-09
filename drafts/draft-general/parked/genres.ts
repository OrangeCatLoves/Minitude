/**
 * Choosing what to play (the owner, 4 to 5 Dec 2026). A solo run or a match plays the questions of the genres the player (or the room's host)
 * ticked: GENERAL (questions anybody can answer a few of, from every genre) is one choice and the default, the eleven genres are the others,
 * and several may be ticked. The browser remembers the last RECENT_MAX questions it was asked so the server can leave them out.
 * Pure: shared by the browser and the server.
 */

/** the choice that means "the General questions of every genre" */
export const GENERAL = 'General'
/** how many recent questions a browser remembers and sends, so they are not asked again soon */
export const RECENT_MAX = 40
/** the most genres one choice may name (General plus every genre, with room to spare) */
export const MAX_GENRES = 16

/** GET /api/genres: what can be chosen, General first, with how many questions each holds (counts only) */
export interface GenresResponse {
  genres: { name: string; count: number }[]
}

/** A choice of genres from the network, cleaned: only names the server knows, each once; nothing usable means General. */
export function cleanGenres(raw: unknown, known: readonly string[]): string[] {
  if (!Array.isArray(raw)) return [GENERAL]
  const ok = new Set(known)
  const out: string[] = []
  for (const g of raw.slice(0, MAX_GENRES)) if (typeof g === 'string' && ok.has(g) && !out.includes(g)) out.push(g)
  return out.length ? out : [GENERAL]
}

/** The recent question ids from the network, cleaned: strings of a sane length, at most RECENT_MAX. */
export function cleanRecent(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 120).slice(-RECENT_MAX)
}

/**
 * The questions a run may use: the General ones when General is chosen, plus every question of each chosen genre; then without the
 * recent ones, as long as at least `need` are left (a narrow choice played often would otherwise run dry: then the recent ones count again,
 * the oldest first). Too few questions for the choice at all (a new genre, or General before it is set) falls back to the whole bank.
 */
export function poolFor<T extends { id: string; category: string; general?: boolean }>(heads: readonly T[], genres: readonly string[], recent: readonly string[], need: number): T[] {
  const cats = new Set(genres)
  let pool = heads.filter((h) => (cats.has(GENERAL) && h.general) || cats.has(h.category))
  if (pool.length < need) pool = heads.slice()
  const fresh = pool.filter((h) => !recent.includes(h.id))
  if (fresh.length >= need) return fresh
  // let back the oldest recent ones until there are enough
  const back = [...recent].filter((id) => pool.some((h) => h.id === id))
  const keepOut = new Set(back.slice(need - fresh.length))
  return pool.filter((h) => !keepOut.has(h.id))
}

/** The words for a choice, for the lobby and the picker: "General", "General + Music", "Music, Sports + Food" */
export function genresLabel(genres: readonly string[]): string {
  const g = genres.length ? genres : [GENERAL]
  if (g.length === 1) return g[0]
  return g.slice(0, -1).join(', ') + ' + ' + g[g.length - 1]
}
