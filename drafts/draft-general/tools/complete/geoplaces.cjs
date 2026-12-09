// GeoNames (CC BY 4.0) for the General PLACE questions: every named feature of the right kind, with its other names in Latin letters,
// filtered by each question's own rules. One pass over allCountries (1.5 GB unzipped) for the natural features, one over cities1000
// (towns of 1,000+ people: the owner's choice, 5 Dec 2026) for the city questions. Merged with Wikidata and today's answers later.
//   node --max-old-space-size=6000 geoplaces.cjs     writes list-build/complete/geo/<question>.json  [{ name, names, cc, n }]
const fs = require('fs'), path = require('path'), readline = require('readline'), { spawn } = require('child_process')
const { key } = require('./lib.cjs')
const GEO = 'C:/Users/weibi/minitude/list-build/geonames'
const OUT = 'C:/Users/weibi/minitude/list-build/complete/geo'
fs.mkdirSync(OUT, { recursive: true })
const latin = (s) => /^[\p{Script=Latin}\p{N}\s'’.,()\-&/]+$/u.test(s) && /\p{L}/u.test(s) && s.length >= 2 && s.length <= 80 && !/https?:|www\./.test(s)
const MOUNTAIN = ['MT', 'PK', 'PKS', 'VLC', 'NTK']
// ponds and dams are not lakes (the questions' rules)
const NOT_RIVER = /\b(ditch|drain|canal|aqueduct)\b/i // man-made channels; a named stream of any size and language (creek, arroyo, ruisseau, sungai) is a river, as the rules say
const NOT_LAKE = /\b(pond|dam|reservoir|tank)\b/i
const SPECS = [
  { id: 'places-river', codes: ['STM', 'STMI'], skip: NOT_RIVER },
  { id: 'places-river-united-states', codes: ['STM', 'STMI'], cc: 'US', skip: NOT_RIVER },
  { id: 'places-lake', codes: ['LK', 'LKS', 'LKI', 'LKN'], skip: NOT_LAKE },
  { id: 'places-lake-canada', codes: ['LK', 'LKS', 'LKI', 'LKN'], cc: 'CA', skip: NOT_LAKE },
  { id: 'places-lake-united-states', codes: ['LK', 'LKS', 'LKI', 'LKN'], cc: 'US', skip: NOT_LAKE },
  { id: 'places-island', codes: ['ISL', 'ISLET', 'ATOL'] },
  { id: 'places-island-indonesia', codes: ['ISL', 'ISLET', 'ATOL'], cc: 'ID' },
  { id: 'places-waterfall', codes: ['FLLS'] },
  { id: 'places-valley-canyon', codes: ['VAL', 'CNYN', 'GRGE'] },
  { id: 'places-beach', codes: ['BCH'] },
  { id: 'places-sea', codes: ['OCN', 'SEA', 'BAY', 'GULF'] },
  { id: 'places-mountain-range', codes: ['MTS'] },
  { id: 'places-mountain-japan', codes: MOUNTAIN, cc: 'JP' },
  { id: 'places-mountain-united-states', codes: MOUNTAIN, cc: 'US' },
]
const CITY = { 'places-city': null, 'places-city-australia': 'AU', 'places-city-brazil': 'BR', 'places-city-canada': 'CA', 'places-city-china': 'CN', 'places-city-france': 'FR', 'places-city-germany': 'DE', 'places-city-greece': 'GR', 'places-city-india': 'IN', 'places-city-italy': 'IT', 'places-city-japan': 'JP', 'places-city-mexico': 'MX', 'places-city-poland': 'PL', 'places-city-russia': 'RU', 'places-city-south-korea': 'KR', 'places-city-spain': 'ES', 'places-city-philippines': 'PH', 'places-city-uk': 'GB', 'places-city-usa': 'US' }

const lists = new Map() // question -> Map key -> { name, names:Set, cc:Set, n }
function add(id, f, names) {
  let m = lists.get(id); if (!m) lists.set(id, (m = new Map()))
  const k = key(f[1]) || key(names[0]); if (!k) return
  const e = m.get(k) ?? { name: latin(f[1]) ? f[1] : names[0], names: new Set(), cc: new Set(), n: 0, pop: 0 }
  for (const n of names) if (e.names.size < 8) e.names.add(n)
  if (f[8]) e.cc.add(f[8].toLowerCase())
  e.n++; e.pop = Math.max(e.pop, Number(f[14]) || 0)
  m.set(k, e)
}
async function pass(zip, file, onRow) {
  const un = spawn('unzip', ['-p', path.join(GEO, zip), file])
  const rl = readline.createInterface({ input: un.stdout, crlfDelay: Infinity })
  for await (const line of rl) onRow(line.split('\t'))
}
;(async () => {
  const byCode = new Map(); for (const s of SPECS) for (const c of s.codes) byCode.set(c, [...(byCode.get(c) ?? []), s])
  await pass('allCountries.zip', 'allCountries.txt', (f) => {
    const specs = byCode.get(f[7]); if (!specs) return
    let names = null
    for (const s of specs) {
      if (s.cc && f[8] !== s.cc) continue
      names ??= [f[1], f[2], ...(f[3] ? f[3].split(',') : [])].filter(latin)
      const kept = s.skip ? names.filter((n) => !s.skip.test(n)) : names
      if (!kept.length || (s.skip && s.skip.test(f[1]))) continue
      add(s.id, f, kept)
    }
  })
  await pass('cities1000.zip', 'cities1000.txt', (f) => {
    if (f[6] !== 'P' || f[7] === 'PPLX') return // a section of a town (a neighbourhood) is not a city
    const names = [f[1], f[2], ...(f[3] ? f[3].split(',') : [])].filter(latin); if (!names.length) return
    for (const [id, cc] of Object.entries(CITY)) if (!cc || f[8] === cc) add(id, f, names)
  })
  for (const [id, m] of lists) {
    const out = [...m.values()].map((e) => ({ name: e.name, names: [...e.names], cc: [...e.cc], n: e.n, ...(e.pop ? { pop: e.pop } : {}) }))
    fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify(out))
    console.log(id.padEnd(32), String(out.length).padStart(7), 'names')
  }
})().catch((e) => { console.error(e); process.exit(1) })
