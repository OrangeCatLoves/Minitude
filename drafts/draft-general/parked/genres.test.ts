import { describe, expect, it } from 'vitest'
import { GENERAL, RECENT_MAX, cleanGenres, cleanRecent, genresLabel, poolFor } from '../src/genres'

const heads = [
  ...Array.from({ length: 10 }, (_, i) => ({ id: `m${i}`, category: 'Music', general: i < 3 })),
  ...Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, category: 'Sports', general: i < 5 })),
  ...Array.from({ length: 4 }, (_, i) => ({ id: `f${i}`, category: 'Food', general: false })),
]
const ids = (xs: { id: string }[]) => xs.map((x) => x.id).sort()

describe('choosing genres', () => {
  it('General is the default and unknown names are dropped', () => {
    expect(cleanGenres(undefined, [GENERAL, 'Music'])).toEqual([GENERAL])
    expect(cleanGenres([], [GENERAL, 'Music'])).toEqual([GENERAL])
    expect(cleanGenres(['Nope', 7, 'Music', 'Music'], [GENERAL, 'Music'])).toEqual(['Music'])
    expect(cleanGenres(['Nope'], [GENERAL, 'Music'])).toEqual([GENERAL])
  })
  it('keeps at most the last RECENT_MAX recent ids, strings only', () => {
    const many = Array.from({ length: 60 }, (_, i) => `q${i}`)
    expect(cleanRecent(many)).toHaveLength(RECENT_MAX)
    expect(cleanRecent(many)[0]).toBe('q20')
    expect(cleanRecent([1, '', 'a'.repeat(200), 'ok'])).toEqual(['ok'])
    expect(cleanRecent('x')).toEqual([])
  })
  it('General plays the General questions of every genre', () => {
    expect(ids(poolFor(heads, [GENERAL], [], 7))).toEqual(ids(heads.filter((h) => h.general)))
  })
  it('a genre plays all of its questions, and choices add up', () => {
    expect(ids(poolFor(heads, ['Music'], [], 7))).toEqual(ids(heads.filter((h) => h.category === 'Music')))
    expect(poolFor(heads, [GENERAL, 'Music'], [], 7)).toHaveLength(15) // 10 music + 5 general sports
  })
  it('leaves out the recent questions while enough remain', () => {
    const pool = poolFor(heads, ['Music'], ['m0', 'm1', 'm2'], 7)
    expect(ids(pool)).toEqual(['m3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9'])
  })
  it('lets the oldest recent ones back when too few would remain', () => {
    const pool = poolFor(heads, ['Music'], ['m0', 'm1', 'm2', 'm3', 'm4'], 7) // 5 fresh, needs 2 back: the oldest, m0 and m1
    expect(ids(pool)).toEqual(['m0', 'm1', 'm5', 'm6', 'm7', 'm8', 'm9'])
  })
  it('falls back to the whole bank when a choice holds too few questions', () => {
    expect(poolFor(heads, ['Food'], [], 7)).toHaveLength(heads.length)
  })
  it('names a choice', () => {
    expect(genresLabel([])).toBe('General')
    expect(genresLabel(['Music'])).toBe('Music')
    expect(genresLabel(['General', 'Music', 'Food'])).toBe('General, Music + Food')
  })
})
