// Wikidata people for the singer / actor / actress / YouTuber questions (QLever, the whole graph):
//   by occupation: Singaporean (citizenship, or born in Singapore) actors, singers and rappers, YouTubers and online creators, with gender;
//   by cast: everyone credited (P161) in a film or TV series from Singapore (P495), with how many such works and their citizenship.
//   node wdpeople.cjs      writes list-build/complete/sg/people/wd.json
const fs = require('fs'), L = require('../lib.cjs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/people/wd.json'
const SG = 'wd:Q334'
const OCC = { actor: 'wd:Q33999', singer: 'wd:Q177220', rapper: 'wd:Q2252262', youtuber: 'wd:Q17125263', influencer: 'wd:Q2906862', streamer: 'wd:Q50279140', vlogger: 'wd:Q4116311', tiktoker: 'wd:Q94791573', host: 'wd:Q947873', comedian: 'wd:Q245068' }
const v = (x) => (x && typeof x === 'object' ? x.value ?? Object.values(x)[0] : x)
async function rows(q) { const out = []; await L.qlever(q, (r) => out.push(r.map(v))); return out }
;(async () => {
  const people = new Map()
  const get = (iri) => { const id = iri.split('/').pop(); if (!people.has(id)) people.set(id, { id, occ: new Set(), works: 0 }); return people.get(id) }
  for (const [k, o] of Object.entries(OCC)) {
    const r = await rows(`SELECT DISTINCT ?p WHERE { ?p wdt:P31 wd:Q5 . { ?p wdt:P27 ${SG} } UNION { ?p wdt:P19/wdt:P17 ${SG} } ?p wdt:P106/wdt:P279* ${o} }`)
    for (const [p] of r) get(p).occ.add(k); console.log(k, r.length)
  }
  const cast = await rows(`SELECT ?p (COUNT(DISTINCT ?w) AS ?n) WHERE { ?w wdt:P495 ${SG} . ?w wdt:P161 ?p . ?p wdt:P31 wd:Q5 } GROUP BY ?p`)
  for (const [p, n] of cast) { const x = get(p); x.works = Number(n); x.occ.add('cast') } console.log('cast of Singapore films and TV', cast.length)
  // details from Wikidata's own API (50 at a time): English label and aliases, gender, citizenship, the en and zh Wikipedia articles
  const ids = [...people.keys()]
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
  for (let i = 0; i < ids.length; i += 50) {
    let j
    for (let k = 0; ; k++) { await sleep(500); try { j = await (await fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|aliases|claims|sitelinks&languages=en|zh|ms&sitefilter=enwiki|zhwiki&ids=' + ids.slice(i, i + 50).join('|'), { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } })).json(); break } catch (e) { if (k > 6) throw e; await sleep(20000) } }
    for (const [id, e] of Object.entries(j.entities ?? {})) {
      const x = people.get(id); const c = e.claims ?? {}; const val = (p) => (c[p] ?? []).map((v) => v.mainsnak?.datavalue?.value?.id).filter(Boolean)
      x.name = e.labels?.en?.value ?? e.labels?.ms?.value ?? null; x.zh = e.labels?.zh?.value ?? null
      x.aliases = (e.aliases?.en ?? []).map((a) => a.value); x.gender = val('P21')[0] ?? null; x.cit = val('P27'); x.born = val('P19')
      x.human = val('P31').includes('Q5'); x.links = Object.keys(e.sitelinks ?? {}).length
      x.en = e.sitelinks?.enwiki?.title ?? null; x.zhwiki = e.sitelinks?.zhwiki?.title ?? null
    }
    if (i % 500 === 0) console.log(' ', i, 'of', ids.length)
  }
  const out = [...people.values()].map((x) => ({ ...x, occ: [...x.occ] }))
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(out.length, 'people')
})().catch((e) => { console.error(e); process.exit(1) })
