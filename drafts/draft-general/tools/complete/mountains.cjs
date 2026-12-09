// PILOT 2: "Name a mountain." (places-mountain), as complete as the free sources allow, worldwide.
// Sources: (1) GeoNames (CC BY 4.0): every named mountain (MT), peak (PK, PKS), volcano (VLC) and nunatak (NTK) on Earth, with its other
// names in Latin script; hills (HLL) and ranges (MTS) are left out, as the question's rules say. (2) Wikidata: mountains AND volcanoes
// (Mount Rinjani is filed as a volcano) that have a Wikipedia article in any language, with their names. (3) Every answer the live
// mountain questions accept today (the world one and the ones for Switzerland, Japan and the United States).
// One answer per name: two mountains called "Black Mountain" are one answer. Rarity by measured fame (QRank); a name no source knows is Mythic.
//   node mountains.cjs     writes list-build/complete/places-mountain/{answers.json, coverage.json, report.txt}
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), readline = require('readline')
const { qlever, qrankOf, key, tiersByFame, OUT } = require('./lib.cjs')
const QID = 'places-mountain'
const DIR = path.join(OUT, QID)
fs.mkdirSync(DIR, { recursive: true })
const GEO = 'C:/Users/weibi/minitude/list-build/geonames'
const CODES = new Set(['MT', 'PK', 'PKS', 'VLC', 'NTK'])
const latin = (s) => /^[\p{Script=Latin}\p{N}\s'’.,()\-&/]+$/u.test(s) && /\p{L}/u.test(s) && s.length >= 2 && s.length <= 80 && !/https?:|www\./.test(s)

;(async () => {
  // ---- GeoNames, streamed (the file is 1.5 GB unzipped)
  const geo = new Map() // key -> { name, names:Set, countries:Set, elev }
  const un = spawn('unzip', ['-p', path.join(GEO, 'allCountries.zip'), 'allCountries.txt'])
  const rl = readline.createInterface({ input: un.stdout })
  let rows = 0
  for await (const line of rl) {
    const f = line.split('\t')
    if (f[6] !== 'T' || !CODES.has(f[7])) continue
    rows++
    const names = [f[1], f[2], ...(f[3] ? f[3].split(',') : [])].filter(latin)
    if (!names.length) continue
    const k = key(f[1]) || key(names[0])
    if (!k) continue
    const g = geo.get(k) ?? { name: latin(f[1]) ? f[1] : names[0], names: new Set(), countries: new Set(), elev: 0 }
    for (const n of names) if (g.names.size < 20) g.names.add(n) // some features carry hundreds of names: 20 is plenty to type
    if (f[8]) g.countries.add(f[8].toLowerCase())
    g.elev = Math.max(g.elev, Number(f[15] || f[16]) || 0)
    geo.set(k, g)
  }
  console.log('GeoNames:', rows, 'features,', geo.size, 'distinct names')

  // ---- Wikidata: mountains and volcanoes with a Wikipedia article in some language
  // through QLever (the Wikidata query service times out on questions this big): every kind of mountain or volcano with an article
  const KIND = '{ ?item wdt:P31/wdt:P279* wd:Q8502 } UNION { ?item wdt:P31/wdt:P279* wd:Q8072 } ?item wikibase:sitelinks ?s . FILTER(?s >= 1)'
  const wd = new Map(), labels = new Map()
  await qlever(`SELECT ?item ?cc ?s WHERE { ${KIND} OPTIONAL { ?item wdt:P17/wdt:P297 ?cc } }`, ([q, cc, s]) => {
    const e = wd.get(q) ?? new Set(); if (cc) e.add(cc.toLowerCase()); wd.set(q, e)
    if (!labels.has(q)) labels.set(q, { en: null, names: [], desc: null, sitelinks: Number(s) || 0 })
  })
  console.log('Wikidata:', wd.size, 'mountains and volcanoes with an article')
  // names: English, then the Latin-script languages with the most mountain articles (GeoNames adds the local names of the rest)
  for (const lang of ['en', 'ceb', 'es', 'fr', 'de', 'it', 'pt', 'id', 'ms', 'vi', 'tr', 'sw', 'tl', 'nl', 'pl', 'ro']) {
    let n = 0
    await qlever(`SELECT ?item ?l WHERE { ${KIND} ?item rdfs:label ?l . FILTER(LANG(?l) = "${lang}") }`, ([q, l]) => {
      const e = labels.get(q); if (!e || !l) return
      if (lang === 'en') e.en = l.v
      if (!e.names.includes(l.v) && e.names.length < 20) e.names.push(l.v); n++
    })
    console.error(`  names in ${lang}: ${n}`)
  }
  await qlever(`SELECT ?item ?l WHERE { ${KIND} ?item skos:altLabel ?l . FILTER(LANG(?l) = "en") }`, ([q, l]) => { const e = labels.get(q); if (e && l && !e.names.includes(l.v) && e.names.length < 30) e.names.push(l.v) })
  for (const e of labels.values()) { e.names = e.names.filter((n) => typeof n === 'string' && latin(n)); if (e.en && !latin(e.en)) e.en = null }
  const fame = await qrankOf([...wd.keys()])

  // ---- merge: Wikidata items first (they carry fame), then GeoNames names, then today's answers
  const byKey = new Map(), list = []
  const put = (ans) => { list.push(ans); for (const n of ans.all) { const k = key(n); if (k && !byKey.has(k)) byKey.set(k, ans) } }
  for (const [q, cc] of wd) {
    const l = labels.get(q); if (!l) continue
    const name = l.en ?? l.names[0]; if (!name) continue
    const hit = byKey.get(key(name))
    if (hit) { hit.fame = Math.max(hit.fame, fame.get(q) ?? l.sitelinks); cc.forEach((c) => hit.countries.add(c)); continue }
    put({ name, all: [name, ...l.names], countries: new Set(cc), sources: new Set(['wikidata']), fame: fame.get(q) ?? l.sitelinks, desc: l.desc })
  }
  for (const g of geo.values()) {
    const hit = [...g.names].map((n) => byKey.get(key(n))).find(Boolean)
    if (hit) { hit.sources.add('geonames'); g.countries.forEach((c) => hit.countries.add(c)); for (const n of g.names) if (!hit.all.includes(n)) hit.all.push(n); continue }
    put({ name: g.name, all: [...g.names], countries: new Set(g.countries), sources: new Set(['geonames']), fame: 0, desc: null })
  }
  const Database = require(path.join(__dirname, '..', '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
  const db = new Database('C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db', { readonly: true })
  const today = db.prepare("SELECT question_id q, name FROM answers WHERE question_id IN ('places-mountain','places-mountain-switzerland','places-mountain-japan','places-mountain-united-states')").all()
  let fromToday = 0
  for (const t of today) if (!byKey.has(key(t.name))) { put({ name: t.name, all: [t.name], countries: new Set(), sources: new Set(['today']), fame: 0, desc: null }); fromToday++ }
  tiersByFame(list)

  const cov = new Map(); for (const a of list) for (const c of a.countries) cov.set(c, (cov.get(c) ?? 0) + 1)
  const countries = fs.readFileSync(path.join(GEO, 'countryInfo.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')).map((f) => ({ code: f[0].toLowerCase(), country: f[4] }))
  const coverage = countries.map((c) => ({ ...c, n: cov.get(c.code) ?? 0 })).sort((a, b) => a.n - b.n)
  const out = list.map((a) => ({ name: a.name, tier: a.tier, aliases: [...new Set(a.all.filter((n) => key(n) !== key(a.name)))].slice(0, 40), countries: [...a.countries], sources: [...a.sources], desc: a.desc }))
  fs.writeFileSync(path.join(DIR, 'answers.json'), JSON.stringify(out))
  fs.writeFileSync(path.join(DIR, 'coverage.json'), JSON.stringify(coverage))
  const bySrc = {}; for (const a of out) { const k = a.sources.sort().join('+'); bySrc[k] = (bySrc[k] ?? 0) + 1 }
  const report = [
    `${QID}: ${out.length} answers (today 1,183; plus ${fromToday} answers of today's mountain questions no source had); aliases ${out.reduce((s, a) => s + a.aliases.length, 0)}`,
    `by source: ${JSON.stringify(bySrc)}`,
    `countries and territories with no mountain: ${coverage.filter((c) => !c.n).length} of ${coverage.length}: ${coverage.filter((c) => !c.n).map((c) => c.country).join(', ')}`,
    `checks: ${['Mount Rinjani', 'Rinjani', 'Bukit Timah Hill', 'Kinabalu', 'Mount Apo', 'Kilimanjaro', 'Mount Kenya', 'Ras Dashen', 'Toubkal', 'Mount Cameroon', 'Pico Duarte', 'Blue Mountain Peak', 'Huascaran', 'Ojos del Salado', 'Chimborazo', 'Mount Wilhelm', 'Aoraki', 'Puncak Jaya', 'Jade Mountain', 'Hallasan', 'Paektu', 'Fansipan', 'Doi Inthanon', 'Ararat', 'Damavand', 'K2', 'Tirich Mir', 'Mount Elgon', 'Mulanje', 'Thabana Ntlenyana', 'Mont Ventoux', 'Triglav', 'Musala', 'Olympus', 'Snaefell', 'Carrauntoohil', 'Galdhopiggen', 'Hvannadalshnukur', 'Gunnbjorn Fjeld', 'Mauna Kea', 'Popocatepetl', 'Tajumulco', 'Mount Hagen', 'Uluru'].map((n) => n + (byKey.has(key(n)) ? ' yes' : ' NO')).join(', ')}`,
  ].join('\n')
  fs.writeFileSync(path.join(DIR, 'report.txt'), report)
  console.log(report)
})().catch((e) => { console.error(e); process.exit(1) })
