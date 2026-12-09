// A first measure of four suggested questions (9 Dec 2026): how many Wikidata items each could draw on, and how well known they are.
// Prints counts by Wikipedia language count (sitelinks) and the best-known and a slice of lesser-known names, for judging depth.
//   node probe4.cjs [payment|crime|event|figure]     writes list-build/complete/probe4/<name>.json
const fs = require('fs'), path = require('path'), L = require('./lib.cjs')
const OUT = path.join(L.OUT, 'probe4'); fs.mkdirSync(OUT, { recursive: true })
const LABEL = `?item rdfs:label ?l . FILTER(LANG(?l) = "en") ?item wikibase:sitelinks ?s .`
const D = `OPTIONAL { ?item schema:description ?d . FILTER(LANG(?d) = "en") }`
const q = (where) => `SELECT DISTINCT ?item ?l ?s ?d WHERE { ${where} ${LABEL} ${D} }`
// each idea is several small queries (one big UNION times out on the query service); their items are pooled
const PAY = ['Q1912682', 'Q986008', 'Q1365703', 'Q1147226', 'Q1436963', 'Q1326019']
const P = {
  // every kind of payment method / system / card / wallet, and the named services that are one (PayPal, Alipay, UPI, iDEAL ...)
  payment: PAY.flatMap((r) => [q(`?item wdt:P279+ wd:${r} .`), q(`?item wdt:P31 wd:${r} .`), q(`?k wdt:P279 wd:${r} . ?item wdt:P31 ?k .`)]),
  // kinds of crime (subclasses of crime, or items that are a "type of crime"); single incidents (with a date) and people are not kinds
  crime: ['?item wdt:P279+ wd:Q83267 .', '?item wdt:P31 wd:Q130583773 .', '?item wdt:P31 wd:Q83267 .'].map((w) => q(w + ' FILTER NOT EXISTS { ?item wdt:P585 ?t } FILTER NOT EXISTS { ?item wdt:P580 ?t2 } FILTER NOT EXISTS { ?item wdt:P31 wd:Q5 }')),
  // historical events (Q13418847 and its kinds), 10 or more Wikipedias; plus wars, battles, revolutions, disasters, treaties, as checks
  event: ['Q13418847', 'Q198', 'Q178561', 'Q10931', 'Q3839081', 'Q131569', 'Q645883', 'Q124734'].map((r) => q(`?item wdt:P31/wdt:P279* wd:${r} . ?item wikibase:sitelinks ?s0 . FILTER(?s0 >= 10)`)),
  // people who died before 1950, with 20 or more Wikipedias (QLever)
  figure: [`SELECT DISTINCT ?item ?l ?s ?d WHERE {
    ?item wdt:P31 wd:Q5 . ?item wdt:P570 ?died . FILTER(YEAR(?died) < 1950) ${LABEL} FILTER(?s >= 20)
    OPTIONAL { ?item schema:description ?d . FILTER(LANG(?d) = "en") } }`],
}
const wdqs = async (query) => {
  for (let k = 0; k < 4; k++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query), { headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'list-build/1.0 (offline word-list builder)' }, signal: AbortSignal.timeout(90000) })
      const t = await r.text(); if (r.ok && t.trim().endsWith('}')) return JSON.parse(t).results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k2, v]) => [k2, v.value.replace('http://www.wikidata.org/entity/', '')])))
      console.log('  query service:', r.status, t.slice(0, 60).replace(/s+/g, ' '))
    } catch (e) { console.log('  query service:', e.cause?.code ?? e.name) }
    await new Promise((ok) => setTimeout(ok, 10000 * (k + 1)))
  }
  console.log('  GAVE UP on one query'); return []
}
;(async () => {
  for (const name of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(P)) {
    const rows = new Map()
    if (name === 'figure') await L.qlever(P[name][0], ([q2, l, s2, d]) => { if (!rows.has(q2)) rows.set(q2, { q: q2, name: l?.v ?? l, s: Number(s2) || 0, d: d?.v ?? d ?? '' }) })
    else for (const query of P[name]) for (const r of await wdqs(query)) if (!rows.has(r.item)) rows.set(r.item, { q: r.item, name: r.l, s: Number(r.s) || 0, d: r.d ?? '' })
    const all = [...rows.values()].sort((a, b) => b.s - a.s)
    fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(all, null, 1))
    const at = (n) => all.filter((x) => x.s >= n).length
    console.log(`\n=== ${name}: ${all.length} items; sitelinks >=5: ${at(5)}, >=10: ${at(10)}, >=20: ${at(20)}, >=50: ${at(50)}, >=100: ${at(100)}`)
    console.log('best known:', all.slice(0, 60).map((x) => x.name + ' ' + x.s).join(', '))
    const mid = all.filter((x) => x.s >= 5 && x.s < 15)
    console.log('5-14 languages (sample):', mid.filter((_, i) => i % Math.max(1, Math.floor(mid.length / 60)) === 0).slice(0, 60).map((x) => x.name).join(', '))
  }
})()
