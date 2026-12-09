// The final merge of the 320 General questions (PLAN.md): for each question, one answer list from
//   1. its complete build: the pilot list (retail, mountains, street food, singers), or the Wikidata build without the fame cut-off
//      (general-part*/bank.json; the species questions from general-species/ when that exists), or for the hand-built questions today's list
//      plus the new answers of their expansion (general-hand/), which are the obscure tail and so Mythic;
//   2. today's answers and aliases (the live snapshot): nothing accepted today is lost, and an answer today has keeps today's rarity when
//      the build does not have it;
//   3. GeoNames (geo/<question>.json) for the place questions: a name that is not yet an answer is a new Mythic answer, one that is becomes
//      another way to write it.
// The 16 country-letter questions, and the two hand lists kept on 9 Dec 2026 (payment method, crime: ideas.cjs), are copied as they are. Rarity of built answers is the build's (rank by fame, the hand-listed head first).
//   node --max-old-space-size=8000 merge.cjs      writes list-build/complete/final/<question>.json, summary.json and summary.txt
const fs = require('fs'), path = require('path')
const { key } = require('./lib.cjs')
const C = 'C:/Users/weibi/minitude/list-build/complete'
const OUT = path.join(C, 'final')
fs.mkdirSync(OUT, { recursive: true })
const Database = require(path.join(__dirname, '..', '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
const db = new Database('C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db', { readonly: true })
const PILOTS = ['misc-retail-chain', 'places-mountain', 'food-street-food', 'music-singer']

// the builds
const built = new Map()
for (const dir of fs.readdirSync(C).filter((d) => /^general-part\d+$/.test(d)).sort().concat(fs.existsSync(path.join(C, 'general-species')) ? ['general-species'] : [])) {
  const f = path.join(C, dir, 'bank.json'); if (!fs.existsSync(f)) continue
  for (const q of JSON.parse(fs.readFileSync(f, 'utf8')).questions) built.set(q.id, q) // later folders (the species rebuild) win
}
const map = fs.readFileSync(path.join(C, 'general-map.tsv'), 'utf8').split('\n').map((l) => l.split('\t')).filter((r) => r[0])
const summary = []
for (const [id, , kind] of map) {
  const head = db.prepare('SELECT id, category, prompt, rules FROM questions WHERE id = ?').get(id)
  const today = db.prepare('SELECT norm, name, tier FROM answers WHERE question_id = ?').all(id)
  const aliases = db.prepare("SELECT norm, canon_norm FROM spellings WHERE question_id = ? AND verdict = 'valid' AND source = 'alias'").all(id)
  const gem = db.prepare('SELECT answer_norm FROM gems WHERE question_id = ?').get(id)?.answer_norm
  const list = [], byKey = new Map()
  const put = (a) => { list.push(a); for (const n of [a.name, ...a.aliases]) { const k = key(n); if (k && !byKey.has(k)) byKey.set(k, a) } }
  const alias = (a, n) => { const k = key(n); if (!k || byKey.has(k)) return; a.aliases.push(n); byKey.set(k, a) }
  let source
  if (PILOTS.includes(id)) { source = 'pilot'; for (const x of JSON.parse(fs.readFileSync(path.join(C, id, 'answers.json'), 'utf8'))) put({ name: x.name, tier: x.tier, aliases: [...x.aliases], from: 'build' }) }
  else if (built.has(id)) { source = 'wikidata build'; for (const x of built.get(id).answers) put({ name: x.name, tier: x.tier, aliases: [...(x.aliases ?? [])], from: 'build' }) }
  else source = 'today' + (fs.existsSync(path.join(C, 'general-hand', id + '.json')) ? ' + expansion' : '')
  // today's answers and aliases
  let keptToday = 0
  const todayByNorm = new Map()
  for (const t of today) {
    const hit = byKey.get(key(t.name)) ?? byKey.get(key(t.norm))
    if (hit) { todayByNorm.set(t.norm, hit); if (t.norm === gem) { hit.gem = true; hit.tier = t.tier } continue }
    const a = { name: t.name, tier: t.tier, aliases: [], from: 'today', ...(t.norm === gem ? { gem: true } : {}) }
    put(a); todayByNorm.set(t.norm, a); keptToday++
  }
  for (const s of aliases) { const a = todayByNorm.get(s.canon_norm); if (a) alias(a, s.norm) }
  // the expansion of a hand-built question: its new answers are the obscure tail
  const hand = path.join(C, 'general-hand', id + '.json')
  let fromHand = 0
  if (fs.existsSync(hand)) for (const x of JSON.parse(fs.readFileSync(hand, 'utf8')).newAnswers) {
    const hit = [x.name, ...(x.aliases ?? [])].map((n) => byKey.get(key(n))).find(Boolean)
    if (hit) { for (const n of [x.name, ...(x.aliases ?? [])]) alias(hit, n); continue }
    put({ name: x.name, tier: 5, aliases: [...(x.aliases ?? [])], from: 'expansion' }); fromHand++
  }
  // GeoNames
  const geo = path.join(C, 'geo', id + '.json')
  let fromGeo = 0
  if (fs.existsSync(geo)) for (const g of JSON.parse(fs.readFileSync(geo, 'utf8'))) {
    const hit = [g.name, ...g.names].map((n) => byKey.get(key(n))).find(Boolean)
    if (hit) { for (const n of g.names) alias(hit, n); continue }
    put({ name: g.name, tier: 5, aliases: g.names.filter((n) => key(n) !== key(g.name)), from: 'geonames' }); fromGeo++
  }
  const tiers = [0, 1, 2, 3, 4, 5].map((t) => list.filter((a) => a.tier === t).length)
  const out = { id, category: head.category, prompt: head.prompt, rules: head.rules, general: true, answers: list.map((a) => ({ name: a.name, tier: a.tier, ...(a.aliases.length ? { aliases: [...new Set(a.aliases)].slice(0, 40) } : {}), ...(a.gem ? { gem: true } : {}) })) }
  fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify(out))
  summary.push({ id, prompt: head.prompt, category: head.category, today: today.length, now: list.length, source, keptToday, fromHand, fromGeo, tiers, gem: list.some((a) => a.gem), aliases: list.reduce((s, a) => s + a.aliases.length, 0) })
}
// the 16 country-letter questions, as built
for (const q of JSON.parse(fs.readFileSync('C:/Users/weibi/minitude/list-build/letters/bank.json', 'utf8')).questions) {
  fs.writeFileSync(path.join(OUT, q.id + '.json'), JSON.stringify(q))
  summary.push({ id: q.id, prompt: q.prompt, category: q.category, today: 0, now: q.answers.length, source: 'country letters', keptToday: 0, fromHand: 0, fromGeo: 0, tiers: [0, 1, 2, 3, 4, 5].map((t) => q.answers.filter((a) => a.tier === t).length), gem: true, aliases: 0 })
}
// the two hand-built questions the owner kept on 9 Dec 2026 (ideas.cjs): payment method, crime
for (const id of ['misc-payment-method', 'misc-crime']) {
  const q = JSON.parse(fs.readFileSync(path.join(C, 'ideas', id + '.json'), 'utf8'))
  fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify(q))
  summary.push({ id, prompt: q.prompt, category: q.category, today: 0, now: q.answers.length, source: 'hand list', keptToday: 0, fromHand: 0, fromGeo: 0, tiers: [0, 1, 2, 3, 4, 5].map((t) => q.answers.filter((a) => a.tier === t).length), gem: q.answers.some((a) => a.gem), aliases: q.answers.reduce((s, a) => s + (a.aliases?.length ?? 0), 0) })
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1))
const tot = (k) => summary.reduce((s, x) => s + x[k], 0)
const lines = [`${summary.length} questions: ${tot('today').toLocaleString()} answers today -> ${tot('now').toLocaleString()}`, `missing a gem: ${summary.filter((s) => !s.gem).map((s) => s.id).join(', ') || 'none'}`, `a tier with fewer than 4 answers: ${summary.filter((s) => s.tiers.some((n) => n < 4)).map((s) => s.id + ' ' + s.tiers.join('/')).join(', ') || 'none'}`, '']
for (const s of [...summary].sort((a, b) => b.now / Math.max(1, b.today) - a.now / Math.max(1, a.today))) lines.push(`${s.id.padEnd(46)} ${String(s.today).padStart(7)} -> ${String(s.now).padStart(7)}  ${s.source}${s.fromGeo ? ' + ' + s.fromGeo + ' GeoNames' : ''}${s.keptToday ? ', ' + s.keptToday + ' only today' : ''}`)
fs.writeFileSync(path.join(OUT, 'summary.txt'), lines.join('\n'))
console.log(lines.slice(0, 3).join('\n'))
