import { describe, expect, it } from 'vitest'
import { BIG_FORMS } from '../src/db/repo'
import { PipelineJudge } from '../src/judge/pipeline'
import { pickDaily } from '../src/daily'
import { testRepo } from './helpers'

// The bank of 9 Dec 2026: General questions are played, a genre's own questions (For Singaporeans :) are stored but wait for the genre
// picker; and lists of hundreds of thousands of answers are checked without reading every form.

describe('General and genre questions', () => {
  it('a genre question is never played and its gem is not counted in the cabinet', () => {
    const repo = testRepo()
    const before = repo.playableHeads().length
    expect(before).toBe(repo.approvedHeads().length) // every question stored before the change is General
    repo.insertQuestion({ id: 'sg-test', category: 'For Singaporeans :)', prompt: 'Name an MRT station.', rules: 'Any.', status: 'approved', source: 'import', at: 1 })
    repo.setGeneral('sg-test', false)
    repo.insertAnswer({ questionId: 'sg-test', norm: 'teck lee', name: 'Teck Lee', tier: 5, source: 'seed', at: 1 })
    const gemsBefore = repo.gemSummary().total
    repo.setGem('sg-test', 'teck lee', 'A station.', null, 1)
    expect(repo.approvedHeads().map((h) => h.id)).toContain('sg-test')
    expect(repo.playableHeads().map((h) => h.id)).not.toContain('sg-test')
    expect(repo.playableHeads()).toHaveLength(before)
    expect(repo.gemSummary().total).toBe(gemsBefore)
    expect(repo.gemSummary().categories.map((c) => c.name)).not.toContain('For Singaporeans :)')
    const picked = pickDaily(repo.playableHeads(), '2026-12-10', repo.lastDailyUse())
    expect(picked.map((h) => h.id)).not.toContain('sg-test')
  })
})

describe('a very long list', () => {
  // BIG_FORMS + 1,000 made-up river names, plus a few real ones
  const big = () => {
    const repo = testRepo()
    repo.insertQuestion({ id: 'rivers', category: 'Places', prompt: 'Name a river.', rules: 'Any.', status: 'approved', source: 'import', at: 1 })
    const add = repo.db.prepare("INSERT INTO answers (question_id, norm, name, tier, source, created_at) VALUES ('rivers', ?, ?, 5, 'seed', 1)")
    repo.db.transaction(() => {
      for (let i = 0; i < BIG_FORMS + 1000; i++) { const n = 'zz' + i.toString(36) + ' creek'; add.run(n, n) }
      for (const [n, t] of [['mekong river', 0], ['mississippi river', 0], ['nile', 0], ['niger river', 1]] as [string, number][]) repo.db.prepare("INSERT INTO answers (question_id, norm, name, tier, source, created_at) VALUES ('rivers', ?, ?, ?, 'seed', 1)").run(n, n.replace(/\b\w/g, (c) => c.toUpperCase()), t)
    })()
    repo.insertSpelling({ questionId: 'rivers', norm: 'mekong', verdict: 'valid', canonNorm: 'mekong river', source: 'alias', at: 1 })
    return repo
  }
  it('reads only the forms near the typed text, and still finds the misspelling', async () => {
    const repo = big()
    expect(repo.formCount('rivers')).toBeGreaterThan(BIG_FORMS)
    expect(repo.nearForms('rivers', 'misisippi river').size).toBeLessThan(10)
    const judge = new PipelineJudge(repo, null)
    const q = { id: 'rivers', category: 'Places', prompt: 'Name a river.', rules: 'Any.' }
    expect((await judge.judge(q, 'Mississipi River')).res).toMatchObject({ status: 'confirm', answer: 'Mississippi River' })
    expect((await judge.judge(q, 'Mekong')).res).toMatchObject({ status: 'valid', answer: 'Mekong River' })
    // a wrong FIRST letter is not corrected on such a list
    expect((await judge.judge(q, 'Bississippi River')).res.status).toBe('unresolved')
  })
  it('searches the answers by their beginning, and pages a rarity quickly', () => {
    const repo = big()
    expect(repo.answerPage('rivers', { tier: null, q: 'Mek', excludeNorm: null, offset: 0, limit: 100 }).rows.map((r) => r.name)).toEqual(['Mekong River'])
    expect(repo.answerPage('rivers', { tier: null, q: 'ni', excludeNorm: null, offset: 0, limit: 100 }).rows.map((r) => r.name)).toEqual(['Nile', 'Niger River'])
    const page = repo.answerPage('rivers', { tier: 5, q: '', excludeNorm: null, offset: 0, limit: 100 })
    expect(page.total).toBe(BIG_FORMS + 1000)
    expect(page.rows).toHaveLength(100)
  })
})

describe('the questions no longer played', () => {
  it('are read from a file (their rows are gone from the database), ids only', async () => {
    const { mkdtempSync, writeFileSync } = await import('node:fs')
    const { tmpdir } = await import('node:os')
    const { join } = await import('node:path')
    const { retiredQuestionIds } = await import('../src/retired')
    const dir = mkdtempSync(join(tmpdir(), 'retired-'))
    writeFileSync(join(dir, 'r.json'), JSON.stringify({ note: 'x', ids: ['old-a', 'old-b', 3] }))
    expect(retiredQuestionIds(join(dir, 'r.json'))).toEqual(['old-a', 'old-b'])
  })
})
