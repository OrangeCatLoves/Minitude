// Extra sources for "For Singaporeans :)", kept in list-build/complete/sg/ext/:
//   gbif-<group>.json  every species with at least 2 records in Singapore on GBIF (CC BY / CC0 records), with its English and scientific
//                      names from Wikidata (GBIF taxon id, P846): [{ key, n, sci, en: [names] }]
//   wiktionary.json    the entries of Wiktionary's "Singlish" and "Singapore English" categories (CC BY-SA)
//   node sources.cjs
const fs = require('fs'), path = require('path')
const L = require('../lib.cjs')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/ext'
fs.mkdirSync(DIR, { recursive: true })
const GROUPS = { bird: 212, animal: 1, plant: 6 }
async function gbif(group, taxon) {
  const file = path.join(DIR, `gbif-${group}.json`); if (fs.existsSync(file)) return
  const counts = new Map()
  const page = async (filter) => { for (let off = 0; off < 10000; off += 1000) {
    const j = await L.get(`https://api.gbif.org/v1/occurrence/search?country=SG&${filter}&limit=0&facet=speciesKey&facetLimit=1000&facetOffset=${off}`)
    const c = j.facets?.[0]?.counts ?? []; for (const x of c) counts.set(x.name, x.count)
    if (c.length < 1000) break
  } }
  // one order at a time: GBIF does not page past 10,000 facet values
  const orders = await L.get(`https://api.gbif.org/v1/occurrence/search?country=SG&taxonKey=${taxon}&limit=0&facet=orderKey&facetLimit=2000`)
  for (const o of orders.facets?.[0]?.counts ?? []) await page('taxonKey=' + o.name)
  await page('taxonKey=' + taxon) // species with no order on record
  const keys = [...counts.keys()].filter((k) => counts.get(k) >= 2)
  const out = new Map(keys.map((k) => [k, { key: k, n: counts.get(k), sci: null, en: [] }]))
  for (let i = 0; i < keys.length; i += 400) {
    const vals = keys.slice(i, i + 400).map((k) => `"${k}"`).join(' ')
    const j = await L.get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(`SELECT ?g ?sci ?en WHERE { VALUES ?g { ${vals} } ?item wdt:P846 ?g . OPTIONAL { ?item wdt:P225 ?sci } OPTIONAL { { ?item rdfs:label ?en } UNION { ?item skos:altLabel ?en } FILTER(LANG(?en) = "en") } }`), { headers: { Accept: 'application/sparql-results+json' } })
    for (const b of j.results.bindings) {
      const o = out.get(b.g.value); if (!o) continue
      if (b.sci && !o.sci) o.sci = b.sci.value
      const en = b.en?.value; if (en && !o.en.includes(en)) o.en.push(en)
    }
  }
  // species Wikidata does not know: their scientific name from GBIF itself
  for (const o of out.values()) if (!o.sci) { const s = await L.get(`https://api.gbif.org/v1/species/${o.key}`).catch(() => null); o.sci = s?.canonicalName ?? null; if (s?.vernacularName && !o.en.includes(s.vernacularName)) o.en.push(s.vernacularName) }
  fs.writeFileSync(file, JSON.stringify([...out.values()]))
  console.log(group, counts.size, 'species on GBIF,', keys.length, 'with 2+ records,', [...out.values()].filter((o) => o.en.length).length, 'with an English name')
}
async function wiktionary() {
  const file = path.join(DIR, 'wiktionary.json'); if (fs.existsSync(file)) return
  const byCat = {}
  for (const cat of ['Singlish', 'Singapore_English', 'Singapore_English_slang', 'Singlish_slang']) {
    const titles = byCat[cat] = []
    let cont = ''
    for (;;) {
      const j = await L.get(`https://en.wiktionary.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:English_${cat}&cmlimit=500&cmnamespace=0&format=json${cont}`).catch(() => null)
      const j2 = j?.query?.categorymembers?.length ? j : await L.get(`https://en.wiktionary.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:${cat}&cmlimit=500&cmnamespace=0&format=json${cont}`).catch(() => null)
      for (const m of j2?.query?.categorymembers ?? []) titles.push(m.title)
      const c = j2?.continue?.cmcontinue; if (!c) break; cont = '&cmcontinue=' + encodeURIComponent(c)
    }
  }
  fs.writeFileSync(file, JSON.stringify(byCat))
  console.log('wiktionary', Object.entries(byCat).map(([k, v]) => k + ' ' + v.length).join(', '))
}
;(async () => { await wiktionary(); if (process.argv[2] === 'wiktionary') return; for (const [g, t] of Object.entries(GROUPS)) await gbif(g, t) })().catch((e) => { console.error(e); process.exit(1) })
