// "For Singaporeans :)" (the owner, 8 Dec 2026): how many answers each candidate question really has, and samples. Three sources:
// Wikidata (things in Singapore, Singaporean people and works), OpenStreetMap (named roads, hawker centres, parks, condos, places of
// worship in Singapore) and Wikipedia's Singaporean-cuisine categories in every language (through PetScan).
//   node measure.cjs     writes list-build/complete/sg/<candidate>.json and counts.txt
const fs = require('fs'), path = require('path')
const L = require('../lib.cjs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg'
fs.mkdirSync(OUT, { recursive: true })
const SG = 'wd:Q334'
const save = (id, names, note) => {
  const uniq = [...new Map(names.filter(Boolean).map((n) => [L.key(n), n])).values()].filter((n) => L.key(n).length >= 2)
  fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify(uniq))
  const line = `${id.padEnd(34)} ${String(uniq.length).padStart(6)}  ${note}\n      e.g. ${uniq.slice(0, 400).filter((_, i) => i % 9 === 0).slice(0, 18).join(' · ')}`
  console.log(line); return line
}
// Wikidata: English (or any) label of items matching a pattern, with an article in some Wikipedia unless `all`
async function wd(pattern, all = false) {
  const rows = await L.sparql(`SELECT DISTINCT ?item ?l WHERE { ${pattern} ${all ? '' : '?item wikibase:sitelinks ?s . FILTER(?s >= 1)'} OPTIONAL { ?item rdfs:label ?l . FILTER(LANG(?l) = "en") } }`)
  return rows.map((r) => r.l).filter(Boolean)
}
// OpenStreetMap inside Singapore: the names of elements matching the tag filters
async function osm(filters) {
  const q = `[out:json][timeout:180];area["ISO3166-1"="SG"][admin_level=2]->.a;(${filters.map((f) => `nwr(area.a)${f};`).join('')});out tags;`
  const servers = ['https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter']
  for (const s of servers) {
    try { const j = await L.get(s + '?data=' + encodeURIComponent(q), { cacheKey: 'sg-osm ' + q, tries: 2, wait: 240000 }); if (j?.elements) return j.elements.map((e) => (e.tags?.['name:en'] || e.tags?.name || '').trim()).filter(Boolean) } catch {}
  }
  console.error('  OpenStreetMap failed: ' + filters.join(' ')); return []
}
const human = `?item wdt:P31 wd:Q5 . ?item wdt:P27 ${SG} .`
;(async () => {
  const lines = []
  const add = async (id, note, f) => { try { lines.push(save(id, await f(), note)) } catch (e) { lines.push(`${id} FAILED ${e.message.slice(0, 100)}`); console.log(id, 'FAILED', e.message.slice(0, 200)) } }
  // ---- places
  await add('sg-road', 'named roads, streets, avenues, lorongs, jalans, expressways (OpenStreetMap)', () => osm(['["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|service|pedestrian)$"]["name"]']))
  await add('sg-neighbourhood', 'towns, estates, neighbourhoods and planning areas (OpenStreetMap places + Wikidata)', async () => [...await osm(['["place"~"^(suburb|neighbourhood|quarter|town|village|hamlet)$"]']), ...await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q123705 wd:Q188509 wd:Q7259744 wd:Q1149652 }`)])
  await add('sg-hawker-centre', 'hawker centres and markets (OpenStreetMap food courts and marketplaces named "...Hawker Centre / Food Centre / Market")', async () => (await osm(['["amenity"~"^(food_court|marketplace)$"]'])).filter((n) => /hawker|food cent|market|food village|food garden|eating house|makan|kopitiam|food court/i.test(n)))
  await add('sg-mall', 'shopping malls and centres (Wikidata + OpenStreetMap shop=mall)', async () => [...await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q31374404 wd:Q11315 wd:Q1366722 }`, true), ...await osm(['["shop"="mall"]'])])
  await add('sg-school', 'primary and secondary schools, junior colleges, polytechnics, ITE, universities, international schools (OpenStreetMap + Wikidata)', async () => [...await osm(['["amenity"~"^(school|college|university)$"]']), ...await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q2385804 .`, true)])
  await add('sg-park', 'parks, gardens, nature reserves and park connectors (OpenStreetMap)', () => osm(['["leisure"~"^(park|nature_reserve|garden)$"]["name"]', '["boundary"="protected_area"]["name"]']))
  await add('sg-worship', 'temples, mosques, churches, gurdwaras, synagogues (OpenStreetMap)', () => osm(['["amenity"="place_of_worship"]["name"]']))
  await add('sg-condo', 'condominiums and private estates (OpenStreetMap residential areas and apartment buildings with a name)', async () => (await osm(['["landuse"="residential"]["name"]', '["building"~"^(apartments|residential)$"]["name"]'])).filter((n) => !/^(blk|block)?\s*\d+[a-z]?$/i.test(n) && !/^hdb/i.test(n)))
  await add('sg-landmark', 'attractions, museums, monuments and landmarks (OpenStreetMap tourism + Wikidata tourist attractions)', async () => [...await osm(['["tourism"~"^(attraction|museum|gallery|theme_park|zoo|aquarium|viewpoint)$"]["name"]', '["historic"]["name"]']), ...await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q570116 .`)])
  await add('sg-hotel', 'hotels (OpenStreetMap)', () => osm(['["tourism"="hotel"]["name"]']))
  await add('sg-island', 'islands of Singapore (Wikidata, any article or none)', () => wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q23442 .`, true))
  await add('sg-bus-interchange', 'bus interchanges and terminals (OpenStreetMap)', async () => (await osm(['["amenity"="bus_station"]["name"]'])))
  // ---- food
  await add('sg-food', 'Singaporean dishes, snacks, kueh, desserts and drinks (Wikipedia "Singaporean cuisine" categories in every language + Malaysian/Singaporean dish question today)', async () => {
    const m = await L.categoryItems('Q7213606', 3)
    const labels = await L.labelsOf([...m.keys()])
    return [...labels.values()].map((l) => l.en ?? l.names[0])
  })
  // ---- people and works
  await add('sg-singer', 'Singaporean singers, rappers and singer-songwriters (Wikidata)', () => wd(`${human} ?item wdt:P106 ?o . ?o wdt:P279* wd:Q177220 .`))
  await add('sg-actor', 'Singaporean actors and actresses (Wikidata)', () => wd(`${human} ?item wdt:P106 ?o . VALUES ?o { wd:Q33999 wd:Q10800557 wd:Q10798782 wd:Q2405480 }`))
  await add('sg-politician', 'Singaporean politicians and Members of Parliament (Wikidata)', () => wd(`${human} ?item wdt:P106 wd:Q82955 .`))
  await add('sg-athlete', 'Singaporean sportspeople (Wikidata: any sport)', () => wd(`${human} ?item wdt:P106 ?o . ?o wdt:P279* wd:Q2066131 .`))
  await add('sg-famous-person', 'any famous Singaporean (Wikidata: citizens with a Wikipedia article in any language)', () => wd(human))
  await add('sg-tv', 'Singaporean TV series and shows, Mediacorp dramas included (Wikidata)', () => wd(`?item wdt:P495 ${SG} . ?item wdt:P31/wdt:P279* wd:Q15416 .`, true))
  await add('sg-film', 'Singaporean films (Wikidata)', () => wd(`?item wdt:P495 ${SG} . ?item wdt:P31/wdt:P279* wd:Q11424 .`, true))
  await add('sg-company', 'Singaporean companies and brands (Wikidata: businesses based in Singapore)', () => wd(`{ ?item wdt:P17 ${SG} } UNION { ?item wdt:P159/wdt:P17 ${SG} } ?item wdt:P31/wdt:P279* wd:Q4830453 .`))
  await add('sg-song', 'Singaporean songs, National Day songs included (Wikidata: songs from Singapore or by Singaporean performers)', () => wd(`{ ?item wdt:P495 ${SG} } UNION { ?item wdt:P175 ?p . ?p wdt:P27 ${SG} } ?item wdt:P31/wdt:P279* wd:Q7366 .`, true))
  await add('sg-mrt', 'MRT and LRT stations (Wikidata: stations in Singapore, any article or none)', () => wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q55488 .`, true))
  fs.writeFileSync(path.join(OUT, 'counts.txt'), lines.join('\n'))
})().catch((e) => { console.error(e); process.exit(1) })
