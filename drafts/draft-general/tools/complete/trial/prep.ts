// The autocorrect trial, step 1: every known form of the four pilot questions, TODAY (the live snapshot: answers + valid spellings) and
// NEW (the pilot lists: names + other names), as "form \t canonical \t tier" files, and one fixed set of test inputs (the same for all).
//   npx tsx prep.ts        (from packages/server)   writes list-build/complete/trial/{<q>.<before|after>.tsv, inputs.json}
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { createRequire } from 'module'
import { normalize } from '../../../../../packages/server/src/normalize'
const req = createRequire('C:/Users/weibi/minitude/Minitude/packages/server/package.json')
const Database = req('better-sqlite3')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/trial'
mkdirSync(OUT, { recursive: true })
const QS = ['misc-retail-chain', 'places-mountain', 'food-street-food', 'music-singer']

// a fixed pseudo-random sequence, so the trial can be run again with the same inputs
let seed = 20261207
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]

const db = new Database('C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db', { readonly: true })
const inputs: { kind: string; text: string; list?: string; meant?: string }[] = []
for (const q of QS) {
  // TODAY
  const before = new Map<string, [string, number]>()
  const tierOf = new Map<string, number>()
  for (const r of db.prepare('SELECT norm, tier FROM answers WHERE question_id = ?').all(q) as any[]) { before.set(r.norm, [r.norm, r.tier]); tierOf.set(r.norm, r.tier) }
  for (const r of db.prepare("SELECT norm, canon_norm FROM spellings WHERE question_id = ? AND verdict = 'valid'").all(q) as any[]) if (!before.has(r.norm)) before.set(r.norm, [r.canon_norm, tierOf.get(r.canon_norm) ?? 0])
  writeFileSync(`${OUT}/${q}.before.tsv`, [...before].map(([f, [c, t]]) => `${f}\t${c}\t${t}`).join('\n'))
  // NEW
  const a = JSON.parse(readFileSync(`C:/Users/weibi/minitude/list-build/complete/${q}/answers.json`, 'utf8')) as { name: string; tier: number; aliases: string[] }[]
  const after = new Map<string, [string, number]>()
  for (const x of a) { const c = normalize(x.name); if (!c) continue; for (const n of [x.name, ...x.aliases]) { const k = normalize(n); if (k && !after.has(k)) after.set(k, [c, x.tier]) } }
  writeFileSync(`${OUT}/${q}.after.tsv`, [...after].map(([f, [c, t]]) => `${f}\t${c}\t${t}`).join('\n'))
  console.log(q, 'today', before.size, 'forms; new', after.size, 'forms')
  // misspellings of real answers of THIS question: 20 of the best-known 310, 20 of the rest; one slip each (a letter dropped,
  // two letters swapped, a wrong vowel, a letter doubled), the kinds of slip people make
  const known = a.filter((x) => x.tier <= 4 && normalize(x.name).length >= 5), rest = a.filter((x) => x.tier === 5 && normalize(x.name).length >= 5 && /^[a-z0-9 '\-.&]+$/i.test(x.name))
  for (const [from, n] of [[known, 20], [rest, 20]] as const) for (let i = 0; i < n; i++) {
    const x = pick(from as any[]); const s = x.name as string
    const at = 1 + Math.floor(rnd() * (s.length - 2)); const kind = Math.floor(rnd() * 4)
    let t = s
    if (kind === 0) t = s.slice(0, at) + s.slice(at + 1)
    else if (kind === 1) t = s.slice(0, at) + s[at + 1] + s[at] + s.slice(at + 2)
    else if (kind === 2) { const v = 'aeiou'; const i2 = [...s].findIndex((c, j) => j >= at && v.includes(c.toLowerCase())); t = i2 < 0 ? s.slice(0, at) + s.slice(at + 1) : s.slice(0, i2) + pick([...v].filter((c) => c !== s[i2].toLowerCase())) + s.slice(i2 + 1) }
    else t = s.slice(0, at) + s[at] + s.slice(at)
    inputs.push({ kind: (from === known ? 'misspelt well-known answer' : 'misspelt obscure answer'), text: t, list: q, meant: x.name })
  }
}
// nonsense: keyboard mashing, made-up words that sound like words, very short strings
const L = 'abcdefghijklmnopqrstuvwxyz', C = 'bcdfghjklmnprstvwz', V = 'aeiou'
for (let i = 0; i < 60; i++) { const n = 4 + Math.floor(rnd() * 9); let s = ''; for (let j = 0; j < n; j++) s += pick([...L]); inputs.push({ kind: 'keyboard mash', text: s }) }
for (let i = 0; i < 60; i++) { const n = 2 + Math.floor(rnd() * 3); let s = ''; for (let j = 0; j < n; j++) s += pick([...C]) + pick([...V]) + (rnd() < 0.3 ? pick([...C]) : ''); inputs.push({ kind: 'made-up word', text: s }) }
for (let i = 0; i < 20; i++) { const n = 2 + Math.floor(rnd() * 2); let s = ''; for (let j = 0; j < n; j++) s += pick([...L]); inputs.push({ kind: 'two or three letters', text: s }) }
const EVERYDAY = ('time year people way day man thing woman life child world school state family student group country problem hand part place case week company system program question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education foot boy age policy music market sense nation plan college interest death experience effect class control care field development role effort rate heart drug show leader light voice wife police mind price report decision son view relationship town road arm difference value building action model season society tax director position player record paper space ground form event official matter center couple site project activity star table need court oil situation cost industry figure street image phone data picture practice piece land product doctor wall patient worker news test movie north love support technology step baby computer type attention film tree source organization hair window evidence population truth song').split(' ')
for (const w of EVERYDAY) inputs.push({ kind: 'everyday word', text: w })
const OTHER = ['Germany', 'Brazil', 'Japan', 'Nigeria', 'Tiger', 'Penguin', 'Giraffe', 'Salmon', 'Toyota', 'Nike', 'Samsung', 'Coca-Cola', 'Albert Einstein', 'Shakespeare', 'Beethoven', 'Lionel Messi', 'Napoleon', 'Cleopatra', 'Eiffel Tower', 'Amazon River', 'Sahara', 'Pacific Ocean', 'Oxygen', 'Mercury', 'Jupiter', 'Photosynthesis', 'Monopoly', 'Chess', 'Titanic', 'Harry Potter', 'Star Wars', 'Hamlet', 'Basketball', 'Cricket', 'Yoga', 'Hammer', 'Bicycle', 'Helicopter', 'Violin', 'Tulip', 'Oak', 'Diamond', 'Bitcoin', 'Python', 'Tuesday', 'December', 'Christmas', 'Ramadan', 'Buddha', 'Zeus']
for (const w of OTHER) inputs.push({ kind: 'well-known thing of another kind', text: w })
writeFileSync(`${OUT}/inputs.json`, JSON.stringify(inputs, null, 1))
console.log(inputs.length, 'inputs:', Object.entries(inputs.reduce((m: any, i) => (m[i.kind] = (m[i.kind] ?? 0) + 1, m), {})).map(([k, v]) => `${k} ${v}`).join(', '))
