// The autocorrect trial, step 2: one list (today's or the new one) against the inputs (or a slice of them), with the live checker's
// own rules (packages/server/src/judge/pipeline.ts decide(), the no-model branch), and the live matcher (match.ts fuzzyFind):
//   accepted   the text is an answer's name or other name, or the same name written another way: counts at once, no question
//   ask        "Did you mean X?" (one answer within the typo allowance; of several equally near, the one rarer than the rest)
//   several    "That could mean more than one answer." (several equally near and equally rare)
//   rejected   "We don't have that one."
//   npx tsx run.ts <question> <before|after> <part> <parts>
import { readFileSync, writeFileSync } from 'fs'
import { fuzzyFind } from '../../../../../packages/server/src/match'
import { normalize } from '../../../../../packages/server/src/normalize'
const DIR = 'C:/Users/weibi/minitude/list-build/complete/trial'
const [q, which, part, parts] = process.argv.slice(2)
const forms = new Map<string, string>(), tier = new Map<string, number>()
for (const line of readFileSync(`${DIR}/${q}.${which}.tsv`, 'utf8').split('\n')) { const [f, c, t] = line.split('\t'); if (!f) continue; forms.set(f, c); tier.set(c, Number(t)) }
const inputs = JSON.parse(readFileSync(`${DIR}/inputs.json`, 'utf8')) as { kind: string; text: string; list?: string; meant?: string }[]
const mine = inputs.map((x, i) => ({ ...x, i })).filter((x) => (!x.list || x.list === q) && x.i % Number(parts) === Number(part))
const out: any[] = []
const t0 = Date.now()
for (const x of mine) {
  const norm = normalize(x.text)
  let r: any
  const t = Date.now()
  if (!norm) r = { outcome: 'rejected' }
  else if (forms.has(norm)) r = { outcome: 'accepted', how: 'name', answer: forms.get(norm) }
  else {
    const f = fuzzyFind(norm, forms)
    if (!f) r = { outcome: 'rejected' }
    else if (f.kind === 'one') r = f.loose ? { outcome: 'accepted', how: 'written another way', answer: f.canon } : { outcome: 'ask', answer: f.canon, slips: f.distance }
    else {
      const top = Math.max(...f.canons.map((c) => tier.get(c) ?? 0)); const rarest = f.canons.filter((c) => (tier.get(c) ?? 0) === top)
      r = rarest.length === 1 ? { outcome: 'ask', answer: rarest[0], of: f.canons.length } : { outcome: 'several', count: f.canons.length, some: f.canons.slice(0, 4) }
    }
  }
  out.push({ ...x, ...r, ms: Date.now() - t })
}
writeFileSync(`${DIR}/res.${q}.${which}.${part}.json`, JSON.stringify(out))
console.log(q, which, part, mine.length, 'inputs', ((Date.now() - t0) / 1000).toFixed(0) + ' s')
