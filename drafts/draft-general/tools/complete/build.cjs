// The general builder of a complete answer list (plan: ../../PLAN.md), driven by a recipe in recipes.cjs:
//   classes     Wikidata items that are any kind of these classes, NO fame cut-off (split by country when big: `byCountry`)
//   queries     extra SPARQL queries returning ?item (occupations, industries ...)
//   categories  Wikipedia categories (their Wikidata ids): the articles in that category of EVERY Wikipedia that has it, `depth` levels down
//   lists       "List of ..." articles (their Wikidata ids): the articles they link to, in every Wikipedia that has them
//   kind        what a category or list article must be a kind of to count (categories drift: "Street food vendors" are people)
//   today       the live questions whose answers count too (so nothing accepted today is lost)
//   person      true: people; surname forms are added (best-known first, so "Sinatra" means Frank Sinatra)
// One answer per Wikidata item; names in every Latin-script language and aliases are other ways to write it. Rarity by measured fame.
//   node build.cjs <recipe>      writes list-build/complete/<question>/{answers.json, coverage.json, report.txt}
const fs = require('fs'), path = require('path')
const L = require('./lib.cjs')
const R = require('./recipes.cjs')[process.argv[2]]
if (!R) throw new Error('no such recipe: ' + process.argv[2])
const DIR = path.join(L.OUT, R.id)
fs.mkdirSync(DIR, { recursive: true })
const log = (...a) => console.log(...a)
const SUFFIX = /^(jr\.?|sr\.?|ii|iii|iv|v)$/i
const surname = (n) => { const t = n.replace(/\(.*?\)/g, '').trim().split(/\s+/); if (t.length < 2) return null; let i = t.length - 1; while (i > 0 && SUFFIX.test(t[i])) i--; return t[i].length >= 4 && !/\d/.test(t[i]) ? t[i] : null }

;(async () => {
  const found = new Map() // qid -> Set of how it was found
  const note = (q, how) => { if (!/^Q\d+$/.test(q)) return; if (!found.has(q)) found.set(q, new Set()); found.get(q).add(how) }
  const ccs = R.byCountry ? await L.sparql('SELECT ?c ?cc WHERE { ?c wdt:P297 ?cc . ?c wdt:P31/wdt:P279* wd:Q6256 . }') : []
  for (const cls of R.classes ?? []) {
    const filter = R.minSitelinks ? `?item wikibase:sitelinks ?s . FILTER(?s >= ${R.minSitelinks})` : ''
    if (R.byCountry) {
      for (const { c } of ccs) for (const r of await L.sparql(`SELECT ?item WHERE { ?item wdt:P31/wdt:P279* wd:${cls} . ?item wdt:P17 wd:${c} . ${filter} }`)) note(r.item, 'wikidata')
      for (const r of await L.sparql(`SELECT ?item WHERE { ?item wdt:P31/wdt:P279* wd:${cls} . FILTER NOT EXISTS { ?item wdt:P17 ?x } ${filter} }`)) note(r.item, 'wikidata')
    } else for (const r of await L.sparql(`SELECT ?item WHERE { ?item wdt:P31/wdt:P279* wd:${cls} . ${filter} }`)) note(r.item, 'wikidata')
    if (R.subclasses) for (const r of await L.sparql(`SELECT ?item WHERE { ?item wdt:P279+ wd:${cls} . }`)) note(r.item, 'wikidata kind')
  }
  for (const q of R.queries ?? []) for (const r of await L.sparql(q)) note(r.item, 'wikidata')
  // big questions (tens of thousands of items) through QLever: `pattern` selects ?item; names, descriptions and countries come the same way
  const pre = { labels: new Map(), cc: new Map() }
  if (R.pattern) {
    const P = `${R.pattern} ?item wikibase:sitelinks ?s . FILTER(?s >= ${R.minSitelinks ?? 1})`
    await L.qlever(`SELECT DISTINCT ?item ?s WHERE { ${P} }`, ([q, s]) => { note(q, 'wikidata'); if (!pre.labels.has(q)) pre.labels.set(q, { en: null, names: [], desc: null, sitelinks: Number(s) || 0 }) })
    log('Wikidata (QLever):', pre.labels.size)
    for (const lang of ['en', 'mul', 'es', 'fr', 'de', 'pt', 'it', 'id', 'vi', 'tr', 'pl', 'nl', 'ms', 'tl', 'sw', 'ha', 'yo']) {
      await L.qlever(`SELECT DISTINCT ?item ?l WHERE { ${P} ?item rdfs:label ?l . FILTER(LANG(?l) = "${lang}") }`, ([q, l]) => {
        const e = pre.labels.get(q); if (!e || !l?.v) return
        if (lang === 'en' || (lang === 'mul' && !e.en)) e.en = l.v
        if (!e.names.includes(l.v)) e.names.push(l.v)
      })
    }
    await L.qlever(`SELECT DISTINCT ?item ?l WHERE { ${P} ?item skos:altLabel ?l . FILTER(LANG(?l) = "en") }`, ([q, l]) => { const e = pre.labels.get(q); if (e && l?.v && !e.names.includes(l.v) && e.names.length < 25) e.names.push(l.v) })
    await L.qlever(`SELECT DISTINCT ?item ?d WHERE { ${P} ?item schema:description ?d . FILTER(LANG(?d) = "en") }`, ([q, d]) => { const e = pre.labels.get(q); if (e && d?.v) e.desc = d.v })
    await L.qlever(`SELECT DISTINCT ?item ?cc WHERE { ${P} ?item ${R.person ? 'wdt:P27' : 'wdt:P495|wdt:P17'}/wdt:P297 ?cc . }`, ([q, cc]) => { if (!cc) return; if (!pre.cc.has(q)) pre.cc.set(q, new Set()); pre.cc.get(q).add(cc.toLowerCase()) })
    for (const e of pre.labels.values()) e.names = e.names.filter((n) => /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{S}\p{M}]+$/u.test(n))
  }
  log('Wikidata:', found.size)
  const viaPages = new Map()
  for (const c of R.categories ?? []) for (const [q, langs] of await L.categoryItems(c, R.depth ?? 2)) { if (!viaPages.has(q)) viaPages.set(q, new Set()); langs.forEach((l) => viaPages.get(q).add(l)) }
  for (const c of R.lists ?? []) for (const [q, langs] of await L.listItems(c)) { if (!viaPages.has(q)) viaPages.set(q, new Set()); langs.forEach((l) => viaPages.get(q).add(l)) }
  if (viaPages.size) {
    const fresh = [...viaPages.keys()].filter((q) => !found.has(q))
    const ok = R.kind ? await L.ofKind(fresh, R.kind) : new Set(fresh)
    for (const q of viaPages.keys()) if (found.has(q) || ok.has(q)) note(q, 'wikipedia ' + [...viaPages.get(q)].slice(0, 6).join(','))
    log('Wikipedia categories and lists:', viaPages.size, 'articles,', ok.size, 'new of the right kind')
  }
  const qids = [...found.keys()]
  const rest = qids.filter((q) => !pre.labels.has(q)) // items found some other way (categories, lists) still go through the query service
  const labels = new Map([...pre.labels, ...(rest.length ? await L.labelsOf(rest) : [])])
  const fame = await L.qrankOf(qids)
  const cc = new Map([...pre.cc, ...(rest.length ? await L.countriesOf(rest) : [])])
  const skip = R.skip ?? (() => false)
  const notKind = R.notKind ? await L.ofKind(qids, R.notKind) : new Set() // an ingredient, sauce, fruit or species filed under a dish category
  let notKindDropped = 0

  const byKey = new Map(), list = []
  const put = (a) => { list.push(a); for (const n of a.all) { const k = L.key(n); if (k && !byKey.has(k)) byKey.set(k, a) } }
  for (const q of qids) {
    const l = labels.get(q); if (!l) continue
    const name = l.en ?? l.names[0]
    if (!name || skip(name, l.desc)) continue
    if (notKind.has(q)) { notKindDropped++; continue }
    const hit = byKey.get(L.key(name))
    const f = fame.get(q) ?? l.sitelinks
    if (hit && R.person !== true) { hit.fame = Math.max(hit.fame, f); for (const n of l.names) if (!hit.all.includes(n)) hit.all.push(n); continue }
    put({ name, qid: q, all: [name, ...l.names], countries: cc.get(q) ?? new Set(), sources: found.get(q), fame: f, desc: l.desc })
  }
  const Database = require(path.join(__dirname, '..', '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
  const db = new Database('C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db', { readonly: true })
  const today = db.prepare(`SELECT name FROM answers WHERE question_id IN (${(R.today ?? [R.id]).map(() => '?').join(',')})`).all(...(R.today ?? [R.id]))
  let kept = 0
  for (const t of today) if (!byKey.has(L.key(t.name))) { put({ name: t.name, qid: null, all: [t.name], countries: new Set(), sources: new Set(['today']), fame: 0, desc: null }); kept++ }
  L.tiersByFame(list)
  list.sort((a, b) => b.fame - a.fame)
  if (R.person) { const taken = new Set(); for (const a of list) { const s = surname(a.name); if (s && !taken.has(L.key(s))) { taken.add(L.key(s)); a.all.push(s) } } }

  const cov = new Map(); for (const a of list) for (const c of a.countries) cov.set(c, (cov.get(c) ?? 0) + 1)
  const countries = fs.readFileSync('C:/Users/weibi/minitude/list-build/geonames/countryInfo.txt', 'utf8').split('\n').filter((x) => x && !x.startsWith('#')).map((x) => x.split('\t')).map((f) => ({ code: f[0].toLowerCase(), country: f[4] }))
  const coverage = countries.map((c) => ({ ...c, n: cov.get(c.code) ?? 0 })).sort((a, b) => a.n - b.n)
  const out = list.map((a) => ({ name: a.name, tier: a.tier, aliases: [...new Set(a.all.filter((n) => L.key(n) !== L.key(a.name)))].slice(0, 40), countries: [...a.countries], sources: [...a.sources], qid: a.qid, desc: a.desc }))
  fs.writeFileSync(path.join(DIR, 'answers.json'), JSON.stringify(out))
  fs.writeFileSync(path.join(DIR, 'coverage.json'), JSON.stringify(coverage))
  const bySrc = {}; for (const a of out) for (const s of a.sources) { const k = s.replace(/ .*/, ''); bySrc[k] = (bySrc[k] ?? 0) + 1 }
  const report = [
    `${R.id}: ${out.length} answers (today ${today.length}; ${kept} of today's kept although no source had them); aliases ${out.reduce((s, a) => s + a.aliases.length, 0)}`,
    `found through: ${JSON.stringify(bySrc)}; left out as not the right kind of thing: ${notKindDropped}`,
    `countries and territories with none: ${coverage.filter((c) => !c.n).length} of ${coverage.length}: ${coverage.filter((c) => !c.n).map((c) => c.country).join(', ')}`,
    `checks: ${(R.checks ?? []).map((n) => n + (byKey.has(L.key(n)) ? ' yes' : ' NO')).join(', ')}`,
  ].join('\n')
  fs.writeFileSync(path.join(DIR, 'report.txt'), report)
  log(report)
})().catch((e) => { console.error(e); process.exit(1) })
