// New rarities for the two live questions whose rarities were set ALPHABETICALLY when the bank was first seeded ("Name a country." and
// "Name a national capital city."): measured fame instead (`fame.cjs`: the middle of three ranks, English Wikipedia readers, readers
// in every language, English books), cut with the question's own counts per rarity (so the question keeps its shape; only WHO is in each rarity changes).
// The owner, 5 Dec 2026: "the rarity is truly based on how well-known ... It shouldn't follow any pattern that isn't based on how known or
// famous an answer is." Writes list-build/letters/retier.json ({question_id, name, norm, from, to}) for `answers set-tier` at release.
//   node drafts/draft-general/tools/retier.cjs
const fs = require('fs'), path = require('path')
const Database = require(path.join(__dirname, '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
const DIR = 'C:/Users/weibi/minitude/list-build/letters'
const db = new Database('C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db', { readonly: true })
const JOBS = [
  { qid: 'places-country', fame: 'countries-fame.json' },
  { qid: 'places-capital-city', fame: 'capitals-fame.json' },
]
const out = []
for (const job of JOBS) {
  const answers = db.prepare('select norm, name, tier from answers where question_id = ?').all(job.qid)
  const fame = new Map(JSON.parse(fs.readFileSync(path.join(DIR, job.fame), 'utf8')).map((v) => [v.name, v]))
  const missing = answers.filter((a) => !fame.get(a.name))
  if (missing.length) throw new Error(`${job.qid}: no fame rank for ${missing.map((m) => m.name).join(', ')}`)
  const cuts = [0, 1, 2, 3, 4, 5].map((t) => answers.filter((a) => a.tier === t).length)
  const ranked = [...answers].sort((a, b) => fame.get(a.name).rank - fame.get(b.name).rank)
  let i = 0, moved = 0
  cuts.forEach((n, tier) => { for (let k = 0; k < n; k++, i++) { const a = ranked[i]; out.push({ question_id: job.qid, name: a.name, norm: a.norm, measures: [fame.get(a.name).en, fame.get(a.name).world, fame.get(a.name).books], rank: i + 1, from: a.tier, to: tier }); if (a.tier !== tier) moved++ } })
  const gem = db.prepare('select answer_norm from gems where question_id = ?').get(job.qid)
  const g = out.find((o) => o.question_id === job.qid && o.norm === gem?.answer_norm)
  console.log(`${job.qid}: ${answers.length} answers, ${moved} change rarity; cuts ${JSON.stringify(cuts)}; gem ${g?.name} rank ${g?.rank} -> ${['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic'][g?.to]}`)
}
fs.writeFileSync(path.join(DIR, 'retier.json'), JSON.stringify(out, null, 1))
