// PILOT 1: "Name a retail chain or supermarket." (misc-retail-chain), as complete as the free sources allow, worldwide.
// Sources: (1) Wikidata items that are a retail chain or any kind of one (supermarket chain, department store chain ...), NO fame cut-off;
// (2) Wikidata businesses whose industry is retail or any kind of it (Cold Storage and Pick n Pay are filed only that way), shops not online;
// (3) the Name Suggestion Index (OpenStreetMap volunteers; BSD licence): every brand of every kind of shop that sells goods, in every country.
//   node retail.cjs      writes list-build/complete/misc-retail-chain/{answers.json, coverage.json, report.txt}
const fs = require('fs'), path = require('path')
const { get, sparql, labelsOf, qrankOf, countryCodes, key, tiersByFame, OUT, categoryItems, ofKind, osmChains } = require('./lib.cjs')
const QID = 'misc-retail-chain'
const DIR = path.join(OUT, QID)
fs.mkdirSync(DIR, { recursive: true })

/** NSI shop types that sell goods (services, dealers of one maker's vehicles, malls, lotteries and adult shops are left out) */
const NSI_SHOPS = ('agrarian alcohol anime appliance art baby_goods bag bakery bathroom_furnishing bed beverages bicycle books butcher camera candles ' +
  'carpet charity cheese chemist chocolate clothes coffee computer confectionery convenience cosmetics country_store craft curtain dairy deli ' +
  'department_store doityourself doors e-cigarette electrical electronics fabric fashion_accessories fishing flooring florist frame frozen_food ' +
  'furniture games garden_centre gas general gift greengrocer hardware health_food hearing_aids herbalist hifi household_linen houseware ' +
  'interior_decoration jewelry kiosk kitchen leather lighting medical_supply mobile_phone mobile_phone_accessories model music musical_instrument ' +
  'newsagent nutrition_supplements nuts optician outdoor paint party pastry pawnbroker perfumery pet photo pottery power_tools printer_ink ' +
  'second_hand seafood spices sports stationery supermarket tea tiles tobacco toys trade tyres vacuum_cleaner variety_store video video_games ' +
  'watches wholesale window_blind wine').split(' ')
const NSI_OTHER = ['amenity/pharmacy']

/** a Wikidata item that is not a chain of shops (Wikidata files restaurant chains under retail chains, and makers list "retail" as an industry) */
const NOT_SHOPS = /restaurant|fast[- ]?food|food ?court|coffee ?(house|shop)?|caf[eé]|pizz|burger|fried chicken|oil|petroleum|gas station|filling station|fuel|energy company|hotel|airline|bank|insurance|online|e-?commerce|marketplace|internet|website|web ?site|shopping (centre|center|mall)|mall|food hall|manufacturer|automaker|conglomerate|technology company|electronics company|pharmaceutical company|brewery|television|telecommunications?|holding company|investment|video game|software|film|song|album|episode|band/i
const SHOPS = /supermarket|hypermarket|grocer|retail(er)?( chain| company| store)?|chain of (stores|shops|supermarkets|pharmacies)|department store|convenience store|discount store|variety store|pharmacy|drugstore|chemist|store chain|shop chain|bookstore|bookshop|stores|shops|wholesale|cash and carry/i
/** company words that players leave off ("Naivas Limited" -> "Naivas", "Organización Soriana" -> "Soriana") */
const shortForms = (n) => {
  const out = new Set(); let m = n
  for (let k = 0; k < 4; k++) m = m.replace(/[,]?\s+(Inc\.?|Incorporated|Corporation|Corp\.?|Company|Co\.?|Ltd\.?|Limited|plc|PLC|AG|SE|SA|S\.A\.(\s?de\s?C\.V\.)?|S\.A\.B\.?( de C\.V\.)?|S\.p\.A\.|GmbH( & Co\. KG)?|KG|N\.V\.|B\.V\.|AB|ASA|A\/S|Oyj|Group|Holdings?|Stores?|Supermarkets?|Hypermarkets?|Retail|Pty|Bhd|Berhad|Tbk|PT)$/i, '').trim()
  m = m.replace(/^(Organizaci[oó]n|Grupo|Groupe|Gruppo|The|PT|NTUC)\s+/i, '').trim()
  if (m && m !== n && m.length >= 3) out.add(m)
  return [...out]
}

/** names that are a kind of shop, not a chain */
const GENERIC = /^(supermarket|supermarkets|pharmacy|chemist|shop|store|market|bakery|butcher|kiosk|grocery|mini ?market|convenience store|department store|retail chain|supermarket chain|chain store|hypermarket|discount store|outlet|duty free)$/i

;(async () => {
  const { byQ: iso, name: countryName } = await countryCodes()
  // ---- Wikidata
  const a = await sparql('SELECT ?item ?c WHERE { ?item wdt:P31/wdt:P279* wd:Q507619 . OPTIONAL { ?item wdt:P17 ?c } }')
  const b = await sparql(`SELECT ?item ?c WHERE {
    ?item wdt:P452/wdt:P279* wd:Q126793 .
    VALUES ?org { wd:Q4830453 wd:Q6881511 wd:Q891723 wd:Q783794 wd:Q658255 wd:Q1589009 wd:Q507619 }
    ?item wdt:P31 ?org .
    FILTER NOT EXISTS { ?item wdt:P452 wd:Q4382945 } FILTER NOT EXISTS { ?item wdt:P31 wd:Q484847 }
    OPTIONAL { ?item wdt:P17 ?c } }`)
  const wd = new Map()
  for (const r of [...a, ...b]) {
    if (!/^Q\d+$/.test(r.item)) continue
    const e = wd.get(r.item) ?? { qid: r.item, countries: new Set(), how: new Set() }
    if (r.c && iso.get(r.c)) e.countries.add(iso.get(r.c))
    e.how.add(a.includes(r) ? 'wikidata retail chain' : 'wikidata retail business')
    wd.set(r.item, e)
  }
  console.log('Wikidata:', a.length, 'chain rows,', b.length, 'retail-business rows,', wd.size, 'items')
  // Wikipedia categories in every language: supermarkets, convenience stores, department stores by country, pharmacy brands, retail companies
  const viaCats = new Map()
  for (const c of ['Q9102570', 'Q8416713', 'Q8374065', 'Q15293345', 'Q8658839']) for (const [q] of await categoryItems(c, 2)) viaCats.set(q, true)
  const orgs = await ofKind([...viaCats.keys()].filter((q) => !wd.has(q)), ['Q4830453', 'Q6881511', 'Q783794', 'Q507619', 'Q891723', 'Q43229'])
  for (const q of orgs) wd.set(q, { qid: q, countries: new Set(), how: new Set(['wikipedia category']) })
  console.log('Wikipedia categories:', viaCats.size, 'articles,', orgs.size, 'new businesses')

  // ---- Name Suggestion Index
  const nsi = []
  for (const f of [...NSI_SHOPS.map((s) => 'shop/' + s), ...NSI_OTHER]) {
    const j = await get(`https://raw.githubusercontent.com/osmlab/name-suggestion-index/main/data/brands/${f}.json`)
    for (const it of j?.items ?? []) {
      const tags = it.tags ?? {}
      const names = [it.displayName, tags.brand, tags.name, tags['brand:en'], tags['name:en']].filter(Boolean)
      const include = (it.locationSet?.include ?? []).filter((c) => typeof c === 'string' && /^[a-z]{2}$/.test(c))
      nsi.push({ names: [...new Set(names)], qid: tags['brand:wikidata'] ?? null, countries: include, kind: f })
    }
  }
  console.log('Name Suggestion Index:', nsi.length, 'brands')

  // ---- labels of every Wikidata item (also the ones NSI points to)
  for (const n of nsi) if (n.qid && /^Q\d+$/.test(n.qid) && !wd.has(n.qid)) wd.set(n.qid, { qid: n.qid, countries: new Set(), how: new Set(['nsi']) })
  const labels = await labelsOf([...wd.keys()])
  const fame = await qrankOf([...wd.keys()])

  // ---- merge into answers: one per Wikidata item; NSI brands without an item become answers of their own (unless their name is taken)
  const answers = new Map() // key(name) -> answer
  const dropped = []
  const byKey = new Map()
  const add = (ans) => { for (const n of ans.all) { const k = key(n); if (k && !byKey.has(k)) byKey.set(k, ans) } }
  for (const [q, e] of wd) {
    const l = labels.get(q)
    if (!l) continue
    const name = l.en ?? l.names[0]
    if (!name || GENERIC.test(name)) continue
    const confirmed = nsi.some((n) => n.qid === q) // the Name Suggestion Index lists it as a brand of shop
    if (!confirmed && l.desc && NOT_SHOPS.test(l.desc) && !SHOPS.test(l.desc)) { dropped.push(name + ' (' + l.desc + ')'); continue }
    if (!confirmed && !e.how.has('wikidata retail chain') && !(l.desc && SHOPS.test(l.desc))) { dropped.push(name + ' (' + (l.desc ?? 'no description') + ')'); continue }
    const all = [name, ...l.names].filter((n) => !GENERIC.test(n))
    for (const n of [...all]) all.push(...shortForms(n))
    const ans = { name, qid: q, desc: l.desc, all, countries: e.countries, sources: e.how, fame: fame.get(q) ?? l.sitelinks }
    answers.set(q, ans); add(ans)
  }
  for (const n of nsi) {
    if (n.qid && answers.has(n.qid)) { const ans = answers.get(n.qid); n.countries.forEach((c) => ans.countries.add(c)); ans.sources.add('nsi'); for (const nm of n.names) if (!ans.all.includes(nm)) ans.all.push(nm); if (shortForms(ans.name).length || ans.name.length > n.names[0].length + 8) ans.name = n.names[0]; add(ans); continue }
    const hit = n.names.map((nm) => byKey.get(key(nm))).find(Boolean)
    if (hit) { n.countries.forEach((c) => hit.countries.add(c)); hit.sources.add('nsi'); continue }
    const name = n.names[0]
    if (!name || GENERIC.test(name) || key(name).length < 2) continue
    const ans = { name, qid: null, desc: null, all: n.names, countries: new Set(n.countries), sources: new Set(['nsi']), fame: 0 }
    answers.set('nsi:' + key(name), ans); add(ans)
  }
  // ---- OpenStreetMap, for every country with five chains or fewer so far: names carried by two or more shops of the kinds that sell goods
  const cov0 = new Map(); for (const x of answers.values()) for (const c of x.countries) cov0.set(c, (cov0.get(c) ?? 0) + 1)
  const thin = [...new Set(iso.values())].filter((c) => (cov0.get(c) ?? 0) <= 5 && c.length === 2)
  let fromOsm = 0
  const candidates = new Map()
  const OSM_SHOPS = ['supermarket', 'convenience', 'department_store', 'variety_store', 'wholesale', 'general', 'hardware', 'doityourself', 'chemist', 'clothes', 'shoes', 'electronics', 'mobile_phone', 'furniture', 'books', 'optician', 'bakery', 'cosmetics', 'jewelry', 'sports', 'toys', 'stationery', 'beverages', 'alcohol']
  const results = new Map()
  const FAILED = path.join(DIR, 'osm-failed.json') // countries the overloaded servers refused: skipped on reruns, retried with RETRY_OSM=1
  const failed = new Set(fs.existsSync(FAILED) && !process.env.RETRY_OSM ? JSON.parse(fs.readFileSync(FAILED, 'utf8')) : [])
  const todo = thin.filter((c) => !failed.has(c))
  for (let i = 0; i < todo.length; i += 3) { // three servers at a time
    await Promise.all(todo.slice(i, i + 3).map(async (c, k) => {
      try { results.set(c, await osmChains(c, OSM_SHOPS, ['pharmacy'], 2, k)) } catch { console.error('  OpenStreetMap failed for ' + c); failed.add(c); fs.writeFileSync(FAILED, JSON.stringify([...failed])) }
      process.stderr.write(`  OpenStreetMap done ${c}
`)
    }))
    process.stderr.write(`  OpenStreetMap ${Math.min(i + 3, todo.length)}/${todo.length}
`)
  }
  for (const c of thin) {
    const chains = results.get(c)
    if (!chains) continue
    for (const [n] of chains) {
      const hit = byKey.get(key(n))
      if (hit) { hit.countries.add(c); hit.sources.add('osm'); continue }
      // a name only OpenStreetMap knows is a CANDIDATE for a person to tick on the review sheet, not an answer (half are shop descriptions or mottos)
      if (!/\p{Script=Latin}/u.test(n)) continue
      const k = key(n); const cand = candidates.get(k) ?? { name: n, countries: new Set(), shops: 0 }; cand.countries.add(c); cand.shops += chains.get(n); candidates.set(k, cand); fromOsm++
    }
  }
  fs.writeFileSync(path.join(DIR, 'osm-candidates.json'), JSON.stringify([...candidates.values()].map((x) => ({ ...x, countries: [...x.countries] })).sort((a, b) => b.shops - a.shops), null, 1))
  console.log('OpenStreetMap:', thin.length, 'thin countries,', candidates.size, 'candidates for review (osm-candidates.json)')
  const list = [...answers.values()]
  tiersByFame(list)

  // ---- coverage by country
  const cov = new Map()
  for (const a of list) for (const c of a.countries) cov.set(c, (cov.get(c) ?? 0) + 1)
  const allCountries = [...new Set(iso.values())]
  const coverage = allCountries.map((c) => ({ code: c, country: countryName.get(c), n: cov.get(c) ?? 0 })).sort((x, y) => x.n - y.n)

  // ---- compare with today
  const Database = require(path.join(__dirname, '..', '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
  const db = new Database('C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db', { readonly: true })
  const today = db.prepare('SELECT name FROM answers WHERE question_id = ?').all(QID).map((r) => r.name)
  const lost = today.filter((n) => !byKey.has(key(n)))

  const out = list.map((a) => ({ name: a.name, tier: a.tier, aliases: [...new Set(a.all.filter((n) => key(n) !== key(a.name)))], countries: [...a.countries], sources: [...a.sources], qid: a.qid, desc: a.desc }))
  fs.writeFileSync(path.join(DIR, 'answers.json'), JSON.stringify(out))
  fs.writeFileSync(path.join(DIR, 'coverage.json'), JSON.stringify(coverage))
  const bySrc = {}; for (const a of out) { const k = a.sources.sort().join('+'); bySrc[k] = (bySrc[k] ?? 0) + 1 }
  const report = [
    `${QID}: ${out.length} answers (today ${today.length}); aliases ${out.reduce((s, a) => s + a.aliases.length, 0)}`,
    `by source: ${JSON.stringify(bySrc)}`,
    `left out as not a chain of shops: ${dropped.length} (dropped.txt)`,
    `today's answers not in the new list: ${lost.length}${lost.length ? ' (' + lost.slice(0, 30).join(', ') + ')' : ''}`,
    `countries with no chain: ${coverage.filter((c) => !c.n).length} of ${coverage.length}: ${coverage.filter((c) => !c.n).map((c) => c.country).join(', ')}`,
    `fewest (1-3): ${coverage.filter((c) => c.n > 0 && c.n <= 3).map((c) => c.country + ' ' + c.n).join(', ')}`,
    `checks: ${['Sheng Siong', 'FairPrice', 'NTUC FairPrice', 'Cold Storage', 'Giant', 'Shoprite', 'Pick n Pay', 'Jumia', 'Nakumatt', 'Naivas', 'Oxxo', 'Soriana', 'Big Bazaar', 'D-Mart', 'Lulu Hypermarket', 'Alfamart', 'Indomaret', 'SM Supermarket', 'Puregold', 'Woolworths', 'Coles', 'Pak\'nSave', 'Biedronka', 'Magnit', 'Pyaterochka', 'Migros', 'Coop', 'Carrefour', 'Spar', 'Ekono', 'Tienda Inglesa', 'Massy', 'Naivas', 'Soriana', 'Tottus', 'Exito', 'Lider', 'Jumbo', 'Hiper Tottus', 'Marjane', 'Carrefour Market'].map((n) => n + (byKey.has(key(n)) ? ' yes' : ' NO')).join(', ')}`,
  ].join('\n')
  fs.writeFileSync(path.join(DIR, 'dropped.txt'), dropped.join(String.fromCharCode(10)))
  fs.writeFileSync(path.join(DIR, 'report.txt'), report)
  console.log(report)
})().catch((e) => { console.error(e); process.exit(1) })
