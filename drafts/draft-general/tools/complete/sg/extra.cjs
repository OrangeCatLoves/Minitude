// Sources for two more "For Singaporeans :)" questions, written to list-build/complete/sg/ext/:
//   sg-surnames.json  "Name a common surname in Singapore."
//       1. the ranked Chinese Singaporean surnames of Statistics Singapore (Wikipedia, "List of common Chinese surnames", Singapore,
//          both tables), with the number of people; their Hanyu Pinyin and the dialect forms the table names (Chan for Cantonese ...)
//       2. other romanisations of Chinese surnames (the article's big table) that are the first word of the names of at least two
//          Singaporeans in the genre's people lists (famous person, politician, athlete ...)
//       3. Indian and Eurasian surnames from a hand list, each kept only if a Singaporean in those lists has it as the last word
//   changi.json  "Name a city you can fly to directly from Changi Airport."  The passenger destination table of Wikipedia's
//       "Singapore Changi Airport", merged by city; sig = how many airlines fly there
//   node extra.cjs
const fs = require('fs'), path = require('path')
const SG = 'C:/Users/weibi/minitude/list-build/complete/sg'
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const wiki = async (page, extra = '') => (await (await fetch(`https://en.wikipedia.org/w/api.php?action=parse&redirects=1&format=json&prop=wikitext&page=${encodeURIComponent(page)}${extra}`, { headers: { 'User-Agent': 'list-build/1.0' } })).json()).parse.wikitext['*']
const unlink = (s) => s.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1').replace(/\[\[([^\]]*)\]\]/g, '$1').replace(/'''/g, '').replace(/<[^>]+>/g, ' ')

async function surnames() {
  const t = await wiki('List of common Chinese surnames')
  const out = new Map() // key -> { name, sig, src, aliases }
  const put = (name, sig, src, aliases = []) => { const k = key(name); const o = out.get(k); if (o) { o.sig = Math.max(o.sig, sig); for (const a of aliases) if (!o.aliases.includes(a) && key(a) !== k) o.aliases.push(a); return } out.set(k, { name, sig, src, aliases: aliases.filter((a) => key(a) !== k) }) }
  // 1. Statistics Singapore
  const sec = t.slice(t.indexOf('=== 2000 ==='), t.indexOf('==Thailand'))
  const census = new Map() // name -> people (the newer table where it has a number)
  const pinyinOf = new Map()
  for (const part of sec.split(/=== ?Newer version ?===/)) for (const r of part.split(/\n\|-/).slice(1)) {
    const cells = r.split(/\n[|!]/).map((c) => unlink(c.replace(/^\s*(colspan|rowspan)="\d"\s*\|/, '')).trim()).filter(Boolean)
    if (!/^\d+$/.test(cells[0])) continue
    const rank = Number(cells[0]), name = cells[1]
    const num = cells.map((c) => /^\d{1,3}(,\d{3})+$|^\d{3,}$/.test(c) ? Number(c.replace(/,/g, '')) : 0).find((n) => n > 0) ?? 0
    // no number (the lower ranks of the newer table): about 5,000 people, a little less for each rank further down
    census.set(name, Math.max(census.get(name) ?? 0, num || Math.max(1000, 6000 - rank * 10)))
    for (const c of cells.slice(2)) {
      if (/^[A-Z][a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+$/.test(c) && /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(c)) pinyinOf.set(name, fold(c))
      for (const m of c.matchAll(/\b([A-Z][a-z]+) (?:or ([A-Z][a-z]+) )?for\b/g)) for (const f of [m[1], m[2]].filter(Boolean)) if (!census.has(f)) put(f, (census.get(name) ?? 5000) / 8, 'Statistics Singapore (other form)')
    }
  }
  for (const [n, people] of census) put(n, people, 'Statistics Singapore')
  // Hanyu Pinyin forms: used by fewer Singaporeans than the dialect form of the same surname
  for (const [n, py] of pinyinOf) if (!census.has(py)) put(py, census.get(n) / 20, 'Hanyu Pinyin of a census surname')
  // the people lists of the genre (names as Wikidata and wiki.sg write them)
  const people = []
  for (const id of ['sg-famous-person', 'sg-politician', 'sg-athlete', 'sg-celebrity', 'sg-writer-artist', 'sg-footballer', 'sg-musician-band']) {
    const f = path.join(SG, 'final', id + '.json'); if (fs.existsSync(f)) for (const a of JSON.parse(fs.readFileSync(f, 'utf8')).answers) people.push(a.name)
  }
  // 2. other Chinese romanisations: a word in the cells of the article's first table (the romanisations, not its notes and references)
  //    that is the FIRST word of at least two Singaporeans' names written surname first ("Thio Gim Hock"), and is the first word more
  //    often than it is a given-name word ("Tan Siew Ling" makes Siew a given name; "Siew Ling Tan" is written given name first)
  const tb = t.slice(t.indexOf('{|'), t.indexOf('\n|}', t.indexOf('{|')))
  const roman = new Set(); for (const line of tb.split('\n').filter((l) => l.startsWith('|') && !l.startsWith('|-'))) for (const m of unlink(line.replace(/<small>.*?<\/small>/g, '')).matchAll(/\b([A-Z][a-z]{1,6})\b/g)) roman.add(m[1])
  const known = new Set(out.keys())
  const first = new Map(), given = new Map()
  for (const n of people) {
    const w = n.split(/\s+/); if (w.length !== 3 || !w.every((x) => /^[A-Z][a-z]+$/.test(x))) continue
    if (known.has(key(w[0]))) { for (const g of w.slice(1)) given.set(g, (given.get(g) ?? 0) + 1); continue }
    if (known.has(key(w[2]))) { for (const g of w.slice(0, 2)) given.set(g, (given.get(g) ?? 0) + 1); continue }
    first.set(w[0], (first.get(w[0]) ?? 0) + 1)
  }
  for (const [w, c] of first) if (c >= 2 && roman.has(w) && !out.has(key(w)) && c > (given.get(w) ?? 0)) put(w, c * 40, 'Singaporeans in the people lists')
  // 3. Indian and Eurasian surnames, kept only with a Singaporean who has it (no given names: Rahim, Raj; no names that are not
  //    distinctly Eurasian or Indian: Clarke, Shelley, Martens)
  const HAND = ['Singh', 'Kaur', 'Gill', 'Sandhu', 'Dhillon', 'Sidhu', 'Grewal', 'Pillai', 'Nair', 'Menon', 'Naidu', 'Rao', 'Reddy', 'Iyer', 'Kurup', 'Panicker', 'Nambiar', 'Shah', 'Patel', 'Gupta', 'Sharma', 'Chettiar', 'Mudaliar', 'Thevar', 'Hiranandani', 'Melwani', 'Mirpuri', 'Daswani', 'Jumabhoy', 'Marican', 'Maricar', 'Alsagoff', 'Aljunied', 'Alkaff', 'de Souza', 'Pereira', 'Rozario', 'Shepherdson', 'Westerhout', 'Oliveiro', "D'Cruz", 'Fernandez', 'Fernandes', 'Gomes', 'Gomez', 'Sequeira', 'Theseira', 'Aeria', 'de Silva', 'Woodford', 'Scully', 'Rodrigues', 'Rodrigo', 'Monteiro', 'Pinto', 'de Rozario', 'Danker', 'Schoon', 'Conceicao', 'Hendricks', 'Minjoot', 'Le Cain', 'Ferroa', 'Lazaroo', 'Nonis', 'Netto', "D'Silva", 'Rodriguez', 'Tessensohn', 'Oehlers', 'Lourdes']
  const last = new Map(); for (const n of people) { const k = key(n.split(/\s+/).slice(-1)[0]); last.set(k, (last.get(k) ?? 0) + 1); const k2 = key(n.split(/\s+/).slice(-2).join(' ')); last.set(k2, (last.get(k2) ?? 0) + 1) }
  const held = []
  for (const s of HAND) { if (out.has(key(s))) continue; const c = last.get(key(s)) ?? 0; if (c) put(s, c * 40, 'Indian or Eurasian (hand list, carried by Singaporeans)'); else held.push(s) }
  const list = [...out.values()]
  fs.writeFileSync(path.join(SG, 'ext', 'sg-surnames.json'), JSON.stringify(list, null, 1))
  const by = {}; for (const o of list) by[o.src] = (by[o.src] ?? 0) + 1
  console.log('surnames', list.length, JSON.stringify(by), '| held back (no Singaporean in the lists has it):', held.join(', '))
}

async function changi() {
  const all = await wiki('Singapore Changi Airport', '&section=16')
  const t = all.replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '').replace(/<!--[\s\S]*?-->/g, '')
  const CITY = { 'Denpasar': ['Bali'], 'Bengaluru': ['Bangalore'], 'Chennai': ['Madras'], 'Mumbai': ['Bombay'], 'Kolkata': ['Calcutta'], 'Ho Chi Minh City': ['Saigon', 'HCMC'], 'Yangon': ['Rangoon'], 'Tiruchirappalli': ['Trichy', 'Tiruchi'], 'Thiruvananthapuram': ['Trivandrum'], 'Kochi': ['Cochin'], 'Visakhapatnam': ['Vizag'], 'Beijing': ['Peking'], 'Guangzhou': ['Canton'], 'Şymkent': ['Shymkent'], 'Clark': ['Angeles', 'Clark Freeport'], 'Tanjung Pandan': ['Belitung'], 'Malé': [], 'Seattle': ['Tacoma'], 'New York': ['New York City', 'NYC', 'JFK'], 'Bahrain': ['Manama'], 'Delhi': ['New Delhi'], 'Kuala Lumpur': ['KL'], 'Hong Kong': ['HK'], 'Lombok': ['Mataram'], 'Malacca': ['Melaka'], 'Penang': ['George Town'], 'Phuket': [], 'Seoul': ['Incheon'], 'Busan': ['Pusan'], 'Paro': [], 'Dili': [] }
  const AIRPORT = { 'Tokyo–Narita': 'Narita', 'Tokyo–Haneda': 'Haneda', 'Bangkok–Suvarnabhumi': 'Suvarnabhumi', 'Bangkok–Don Mueang': 'Don Mueang', 'London–Heathrow': 'Heathrow', 'London–Gatwick': 'Gatwick', 'Paris–Charles de Gaulle': 'Charles de Gaulle', 'Jakarta–Soekarno-Hatta': 'Soekarno-Hatta', 'Kuala Lumpur–Subang': 'Subang', 'Osaka–Kansai': 'Kansai', 'Nagoya–Centrair': 'Centrair', 'Sapporo–Chitose': 'Chitose', 'Milan–Malpensa': 'Malpensa', 'Rome–Fiumicino': 'Fiumicino', 'Beijing–Daxing': 'Daxing', 'Shanghai–Pudong': 'Pudong', 'Johannesburg–O. R. Tambo': 'O. R. Tambo' }
  const cities = new Map(); const airlines = new Set()
  for (const l of t.split('\n').filter((x) => x.startsWith('|'))) {
    const cells = l.slice(1).split(/\s\|\s/); if (cells.length < 2) continue; airlines.add(cells[0].trim())
    for (const m of cells.slice(1).join(' ').matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
      const shown = (m[2] || m[1]).trim(); if (/seasonal|charter|terminal/i.test(shown)) continue
      let city = shown.split('–')[0].trim(); if (city === 'Seattle/Tacoma') city = 'Seattle'; if (/^JFK$|New York/.test(shown)) city = 'New York'
      const o = cities.get(city) ?? { name: city, airlines: new Set(), aliases: new Set(CITY[city] ?? []), airports: new Set() }
      o.airlines.add(cells[0].trim()); if (AIRPORT[shown]) o.aliases.add(AIRPORT[shown]); o.airports.add(m[1].trim())
      cities.set(city, o)
    }
  }
  // how well known each city is: airport article -> its Wikidata item -> the place it serves (P931) -> how many Wikipedias have that place
  const titles = [...new Set([...cities.values()].flatMap((o) => [...o.airports]))], qidOf = new Map()
  for (let i = 0; i < titles.length; i += 50) {
    const j = await (await fetch('https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=pageprops&ppprop=wikibase_item&format=json&titles=' + encodeURIComponent(titles.slice(i, i + 50).join('|')), { headers: { 'User-Agent': 'list-build/1.0' } })).json()
    const back = new Map(); for (const r of j.query.redirects ?? []) back.set(r.to, r.from); for (const r of j.query.normalized ?? []) back.set(r.to, r.from)
    for (const p of Object.values(j.query.pages)) if (p.pageprops?.wikibase_item) { let t = p.title; qidOf.set(t, p.pageprops.wikibase_item); while (back.has(t)) { t = back.get(t); qidOf.set(t, p.pageprops.wikibase_item) } }
  }
  const qids = [...new Set(qidOf.values())]
  const q = `SELECT ?a (MAX(?sl) AS ?s) WHERE { VALUES ?a { ${qids.map((x) => 'wd:' + x).join(' ')} } ?a wdt:P931 ?c . ?c wikibase:sitelinks ?sl } GROUP BY ?a`
  let fameOfAirport = new Map()
  for (let i = 0; i < 5 && !fameOfAirport.size; i++) {
    const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'list-build/1.0' } })
    const txt = await r.text(); if (!txt.startsWith('{')) { await new Promise((ok) => setTimeout(ok, 20000)); continue }
    fameOfAirport = new Map(JSON.parse(txt).results.bindings.map((b) => [b.a.value.split('/').pop(), Number(b.s.value)]))
  }
  const list = [...cities.values()].map((o) => ({ name: o.name, sig: o.airlines.size, aliases: [...o.aliases], fame: Math.max(0, ...[...o.airports].map((t) => fameOfAirport.get(qidOf.get(t)) ?? 0)) }))
  console.log('no city found for:', list.filter((o) => !o.fame).map((o) => o.name).join(', ') || 'none')
  fs.writeFileSync(path.join(SG, 'ext', 'changi.json'), JSON.stringify(list, null, 1))
  console.log('changi', airlines.size, 'airlines,', list.length, 'cities:', list.sort((a, b) => b.sig - a.sig).map((o) => o.name + ' ' + o.sig).join(', '))
}
;(async () => { await surnames(); await changi() })()
