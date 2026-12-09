/**
 * The bank overhaul (the owner, 9 Dec 2026: "remove ALL the old questions that are no longer in use and let's have the 320 qns from the
 * general and 60 from sg genre fill the database only"). Offline, on a database file (a copy first: see docs/ANSWER_LISTS.md), in one
 * transaction:
 *   0. (the owner, 10 Dec 2026: "delete all the current dailies and planned dailies ... The old questions should all become obsolete and
 *      not occupy the database at all") EVERY Daily set and Daily result is deleted, played or not, and so is every run that asked a question
 *      that is not one of the 380 (with its typed answers);
 *   1. every question that is not one of the 380 is DELETED, with its answers, spellings, gem and its lines in the change log; the ids of
 *      those that were being played are written to --retired-out (packages/server/data/retired-questions.json: the gem cabinet puts a gem
 *      found on one of them on a shelf of its own);
 *   2. the 320 General questions get their merged lists (list-build/complete/final, merge.cjs): every answer and other spelling replaced;
 *      an answer that was already stored keeps how often players gave it, its description and when it was first stored;
 *   3. the 60 "For Singaporeans :)" questions (list-build/complete/sg/final) are stored approved with general = 0 (not played until the
 *      genre picker exists), category "For Singaporeans :)";
 *   4. gems: the one marked in each list, with the description already stored, or the one in the gems files given;
 *   6. VACUUM.
 * Prints what it did and the checks: questions without a gem, gems that are not Mythic, lists with an empty rarity.
 *
 *   npx tsx src/expand/overhaul.ts --db <file> [--general <dir>] [--sg <dir> --sg-ids <file>] [--gems <file,file>] [--retired-out <file>] [--dry]
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openDb } from '../db/open'
import { normalize } from '../normalize'

const arg = (k: string, d?: string) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const LB = 'C:/Users/weibi/minitude/list-build/complete'
const file = arg('db'); if (!file) throw new Error('--db <file> is needed')
const GEN = arg('general', join(LB, 'final'))!
const SG = arg('sg', join(LB, 'sg', 'final'))!
const SG_IDS: string[] = JSON.parse(readFileSync(arg('sg-ids', join(LB, 'sg', 'ids.json'))!, 'utf8'))
const GEM_FILES = (arg('gems', [join(LB, '..', 'letters', 'gems.json'), join(LB, 'ideas', 'gems.json'), join(LB, 'sg', 'gems.json')].join(',')) ?? '').split(',').filter(Boolean)
const SG_CATEGORY = 'For Singaporeans :)'
const RETIRED_OUT = arg('retired-out')

interface ListAnswer { name: string; tier: number; aliases?: string[]; gem?: boolean }
interface List { id: string; category: string; prompt: string; rules: string; answers: ListAnswer[] }

const lists: { q: List; general: boolean }[] = []
for (const f of readdirSync(GEN).filter((f) => f.endsWith('.json') && !f.startsWith('summary'))) lists.push({ q: JSON.parse(readFileSync(join(GEN, f), 'utf8')), general: true })
for (const id of SG_IDS) { const q: List = JSON.parse(readFileSync(join(SG, id + '.json'), 'utf8')); lists.push({ q: { ...q, category: SG_CATEGORY }, general: false }) }
const keep = new Set(lists.map((l) => l.q.id))
if (keep.size !== lists.length) throw new Error('a question id is listed twice')
const gemFile = new Map<string, { answer: string; description: string }>()
for (const f of GEM_FILES) { let j: { gems: { question_id: string; answer: string; description: string }[] }; try { j = JSON.parse(readFileSync(f, 'utf8')) } catch { console.log('  (no gems file ' + f + ')'); continue } for (const g of j.gems) gemFile.set(g.question_id, g) }

const t0 = Date.now()
const db = openDb(file)
const now = Date.now()
const st = {
  q: db.prepare('SELECT * FROM questions WHERE id = ?'),
  insQ: db.prepare(`INSERT INTO questions (id, category, prompt, rules, status, source, model, policy_version, notes, created_at, decided_at, general)
    VALUES (?, ?, ?, ?, 'approved', 'import', NULL, 'v1', NULL, ?, ?, ?)`),
  updQ: db.prepare("UPDATE questions SET category = ?, prompt = ?, rules = ?, status = 'approved', general = ?, decided_at = COALESCE(decided_at, ?) WHERE id = ?"),
  oldAnswers: db.prepare('SELECT norm, description, source, note, times_given, created_at FROM answers WHERE question_id = ?'),
  oldGem: db.prepare('SELECT answer_norm, description, note, created_at FROM gems WHERE question_id = ?'),
  typos: db.prepare("SELECT norm, canon_norm, source, created_at, hits FROM spellings WHERE question_id = ? AND verdict = 'valid' AND source <> 'alias'"),
  invalid: db.prepare("SELECT norm FROM spellings WHERE question_id = ? AND verdict = 'invalid'"),
  delInvalid: db.prepare("DELETE FROM spellings WHERE question_id = ? AND norm = ? AND verdict = 'invalid'"),
  delGem: db.prepare('DELETE FROM gems WHERE question_id = ?'),
  delSpell: db.prepare("DELETE FROM spellings WHERE question_id = ? AND verdict = 'valid'"),
  delAllSpell: db.prepare('DELETE FROM spellings WHERE question_id = ?'),
  delAns: db.prepare('DELETE FROM answers WHERE question_id = ?'),
  insA: db.prepare(`INSERT INTO answers (question_id, norm, name, tier, description, source, model, review, note, times_given, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NULL, 0, ?, ?, ?)`),
  insS: db.prepare("INSERT INTO spellings (question_id, norm, verdict, canon_norm, message, source, model, created_at, hits) VALUES (?, ?, 'valid', ?, NULL, ?, NULL, ?, ?)"),
  insG: db.prepare('INSERT INTO gems (question_id, answer_norm, description, note, created_at) VALUES (?, ?, ?, ?, ?)'),
}
const report: string[] = []
let nAnswers = 0, nSpell = 0, kept = 0
const problems: string[] = []
const raised: string[] = []

db.transaction(() => {
  // 0. every Daily, and every run that asked a question that goes
  const all = db.prepare('SELECT id, status FROM questions').all() as { id: string; status: string }[]
  const gone = all.filter((r) => !keep.has(r.id))
  db.exec('CREATE TEMP TABLE gone (id TEXT PRIMARY KEY)')
  const insGone = db.prepare('INSERT INTO temp.gone (id) VALUES (?)')
  for (const r of gone) insGone.run(r.id)
  const plays = db.prepare('DELETE FROM daily_plays').run().changes
  const sets = db.prepare('DELETE FROM daily_sets').run().changes // daily_set_questions go with them
  const runs = db.prepare(`DELETE FROM runs WHERE mode = 'daily' OR id IN (SELECT run_id FROM run_questions WHERE question_id IN (SELECT id FROM temp.gone))`).run().changes
  report.push(`deleted ${sets} Daily sets (${plays} Daily results) and ${runs} runs that asked a question that goes (with their typed answers)`)
  // 1. the questions that go, and everything about them
  for (const r of gone) { st.delGem.run(r.id); st.delAllSpell.run(r.id); st.delAns.run(r.id) }
  const logs = db.prepare('DELETE FROM changes WHERE question_id IN (SELECT id FROM temp.gone)').run().changes
  db.prepare('DELETE FROM questions WHERE id IN (SELECT id FROM temp.gone)').run()
  const retiredIds = gone.filter((r) => r.status === 'approved').map((r) => r.id).sort()
  report.push(`deleted ${gone.length} questions (${retiredIds.length} of them were being played, ${gone.length - retiredIds.length} drafts or rejected) and ${logs} lines of the change log about them`)
  // 2 and 3. the 380
  let added = 0, replaced = 0
  for (const { q, general } of lists) {
    const before = st.q.get(q.id) as { id: string } | undefined
    if (before) { st.updQ.run(q.category, q.prompt, q.rules, general ? 1 : 0, now, q.id); replaced++ } else { st.insQ.run(q.id, q.category, q.prompt, q.rules, now, now, general ? 1 : 0); added++ }
    const old = new Map((st.oldAnswers.all(q.id) as { norm: string; description: string | null; source: string; note: string | null; times_given: number; created_at: number }[]).map((a) => [a.norm, a]))
    const oldGem = st.oldGem.get(q.id) as { answer_norm: string; description: string | null; note: string | null; created_at: number } | undefined
    const typos = st.typos.all(q.id) as { norm: string; canon_norm: string; source: string; created_at: number; hits: number }[]
    st.delGem.run(q.id); st.delSpell.run(q.id); st.delAns.run(q.id)
    // the new list, by normalised name (two names that normalise the same are one answer: the first, the more common, wins)
    const byNorm = new Map<string, { name: string; tier: number; gem: boolean; aliases: string[] }>()
    for (const a of q.answers) {
      const n = normalize(a.name); if (!n) continue
      const have = byNorm.get(n)
      if (have) { have.tier = Math.min(have.tier, a.tier); have.gem ||= !!a.gem; have.aliases.push(...(a.aliases ?? [])); continue }
      byNorm.set(n, { name: a.name, tier: a.tier, gem: !!a.gem, aliases: [...(a.aliases ?? [])] })
    }
    for (const [n, a] of byNorm) { const o = old.get(n); st.insA.run(q.id, n, a.name, a.tier, o?.description ?? null, o?.source ?? 'seed', o?.note ?? null, o?.times_given ?? 0, o?.created_at ?? now); nAnswers++ }
    const taken = new Set(byNorm.keys())
    for (const [n, a] of byNorm) for (const al of a.aliases) {
      const m = normalize(al); if (!m || taken.has(m)) continue
      taken.add(m); st.insS.run(q.id, m, n, 'alias', now, 0); nSpell++
    }
    // learned spellings (confirmed corrections) whose answer is still there
    for (const t of typos) if (!taken.has(t.norm) && byNorm.has(t.canon_norm)) { taken.add(t.norm); st.insS.run(q.id, t.norm, t.canon_norm, t.source, t.created_at, t.hits) }
    // a stored "does not count" that the new list accepts goes
    for (const i of st.invalid.all(q.id) as { norm: string }[]) if (taken.has(i.norm)) st.delInvalid.run(q.id, i.norm)
    // 4. the gem
    const marked = [...byNorm].filter(([, a]) => a.gem).map(([n]) => n)
    const fromFile = gemFile.get(q.id)
    const gemNorm = marked[0] ?? (fromFile ? normalize(fromFile.answer) : undefined)
    if (marked.length > 1) problems.push(`${q.id}: ${marked.length} answers marked as the gem; the first kept`)
    if (gemNorm && byNorm.has(gemNorm)) {
      // a genre's gem picked by hand from a list whose rarest answers are Legendary or commoner (12 of the 60 Singapore lists have no
      // Mythic tier): the gem is stored Mythic, as every gem is
      if (!general && !marked.length && byNorm.get(gemNorm)!.tier !== 5) { byNorm.get(gemNorm)!.tier = 5; db.prepare('UPDATE answers SET tier = 5 WHERE question_id = ? AND norm = ?').run(q.id, gemNorm); raised.push(`${q.id}: ${byNorm.get(gemNorm)!.name}`) }
      const description = (oldGem && oldGem.answer_norm === gemNorm ? oldGem.description : null) ?? fromFile?.description ?? oldGem?.description ?? null
      st.insG.run(q.id, gemNorm, description, oldGem?.note ?? null, oldGem?.created_at ?? now)
      if (byNorm.get(gemNorm)!.tier !== 5) problems.push(`${q.id}: the gem "${byNorm.get(gemNorm)!.name}" is ${['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary'][byNorm.get(gemNorm)!.tier]}, not Mythic`)
      if (oldGem && oldGem.answer_norm !== gemNorm) problems.push(`${q.id}: the gem changed from "${oldGem.answer_norm}" to "${gemNorm}"`)
      if (!description) problems.push(`${q.id}: the gem has no description`)
    } else problems.push(`${q.id}: no gem` + (gemNorm ? ` ("${gemNorm}" is not an answer)` : ''))
    const tiers = [0, 1, 2, 3, 4, 5].map((t) => [...byNorm.values()].filter((a) => a.tier === t).length)
    if (tiers.some((n) => n === 0)) problems.push(`${q.id}: a rarity with no answer (${tiers.join('/')})`)
    kept++
  }
  report.push(`kept ${kept} questions (${replaced} already stored, ${added} new): ${nAnswers.toLocaleString('en-GB')} answers, ${nSpell.toLocaleString('en-GB')} other spellings`)
  const left = (db.prepare('SELECT COUNT(*) AS n FROM run_questions WHERE question_id NOT IN (SELECT id FROM questions)').get() as { n: number }).n
  if (left) throw new Error(`${left} run questions still point at a deleted question`)
  if (process.argv.includes('--dry')) throw new Error('dry run: nothing written')
  if (RETIRED_OUT) {
    // add to what is there: a question retired once stays retired for the cabinet
    let before: string[] = []
    try { before = JSON.parse(readFileSync(RETIRED_OUT, 'utf8')).ids ?? [] } catch { /* a new file */ }
    const ids = [...new Set([...before, ...retiredIds])].filter((id) => !keep.has(id)).sort()
    writeFileSync(RETIRED_OUT, JSON.stringify({ note: 'questions no longer played (their rows are deleted); a gem a player found on one sits on the retired shelf of the cabinet', ids }, null, 1) + '\n')
    report.push(`${ids.length} retired question ids in ${RETIRED_OUT}`)
  }
})()
report.push(`in ${((Date.now() - t0) / 1000).toFixed(0)} s; vacuum ...`)
db.pragma('wal_checkpoint(TRUNCATE)')
db.exec('VACUUM')
db.close()
report.push(`database ${(statSync(file).size / 1e6).toFixed(0)} MB, done in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
console.log(report.join('\n'))
if (raised.length) console.log(`\n${raised.length} hand-picked gems raised to Mythic: ${raised.join('; ')}`)
console.log(problems.length ? `\n${problems.length} things to look at:\n` + problems.join('\n') : '\nnothing to look at')
