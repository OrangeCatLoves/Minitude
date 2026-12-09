// How often a name is written: Google Books Ngram (English books, 2015 to 2019, the latest years it has), the phrase "in <name>" (which
// leaves out most other meanings: "Chad" the first name, "turkey" the bird). A country or capital known by several names adds them up
// (Burma + Myanmar). A name that clearly means something else as well ("in Georgia" is mostly the US state) gets NO book count, and its
// fame is the middle of the other two measures.
//   node books.cjs <in.json: [{name, title?}]> <countries|capitals> <out.json>
const fs = require('fs')
const [, , IN, KIND, OUT] = process.argv
const items = JSON.parse(fs.readFileSync(IN, 'utf8'))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const COUNTRY = {
  'United States': ['in the United States', 'in America', 'in the USA'],
  'United Kingdom': ['in the United Kingdom', 'in Britain', 'in the UK'],
  "People's Republic of China": ['in China'],
  'Kingdom of the Netherlands': ['in the Netherlands', 'in Holland'],
  'Kingdom of Denmark': ['in Denmark'],
  'The Bahamas': ['in the Bahamas'],
  'The Gambia': ['in the Gambia', 'in Gambia'],
  Philippines: ['in the Philippines'],
  Maldives: ['in the Maldives'],
  Seychelles: ['in the Seychelles'],
  Comoros: ['in the Comoros', 'in Comoros'],
  'Marshall Islands': ['in the Marshall Islands'],
  'Solomon Islands': ['in the Solomon Islands'],
  'Czech Republic': ['in the Czech Republic', 'in Czechia'],
  'Dominican Republic': ['in the Dominican Republic'],
  'Central African Republic': ['in the Central African Republic'],
  'Democratic Republic of the Congo': ['in the Democratic Republic of the Congo', 'in the DRC', 'in the DR Congo'],
  'Republic of the Congo': ['in the Republic of the Congo', 'in Congo-Brazzaville'],
  'United Arab Emirates': ['in the United Arab Emirates', 'in the UAE'],
  'Vatican City': ['in the Vatican', 'in Vatican City'],
  'Federated States of Micronesia': ['in Micronesia'],
  Myanmar: ['in Myanmar', 'in Burma'],
  'Ivory Coast': ['in Ivory Coast', "in Côte d'Ivoire", 'in the Ivory Coast'],
  Eswatini: ['in Eswatini', 'in Swaziland'],
  'Timor-Leste': ['in East Timor', 'in Timor-Leste'],
  'Cape Verde': ['in Cape Verde', 'in Cabo Verde'],
  'North Macedonia': ['in North Macedonia', 'in Macedonia'],
  Georgia: null, // mostly the US state
}
const CAPITAL = {
  'Washington, D.C.': null, Georgetown: null, Kingston: null, Victoria: null, Santiago: null, 'San José': null, Tripoli: null,
  "St. John's": null, Nassau: null, 'Panama City': null, 'La Paz': null, Luxembourg: null, Djibouti: null, 'San Marino': null,
  'Vatican City': ['in the Vatican', 'in Vatican City'], 'Kuwait City': ['in Kuwait City'], Monaco: ['in Monaco'], Singapore: ['in Singapore'],
  Kyiv: ['in Kyiv', 'in Kiev'], Astana: ['in Astana', 'in Nur-Sultan'], 'New Delhi': ['in New Delhi', 'in Delhi'], Beijing: ['in Beijing', 'in Peking'],
  Naypyidaw: ['in Naypyidaw', 'in Nay Pyi Taw'], 'Sri Jayawardenepura Kotte': ['in Kotte', 'in Sri Jayawardenepura'], 'Yaren District': ['in Yaren'],
  'South Tarawa': ['in Tarawa', 'in South Tarawa'], Chișinău: ['in Chisinau', 'in Chișinău'], 'Nukuʻalofa': ["in Nuku'alofa", 'in Nukualofa'],
  Reykjavík: ['in Reykjavik', 'in Reykjavík'], Bogotá: ['in Bogota', 'in Bogotá'], Brasília: ['in Brasilia', 'in Brasília'],
  Asunción: ['in Asuncion', 'in Asunción'], 'São Tomé': ['in Sao Tome', 'in São Tomé'], Yaoundé: ['in Yaounde', 'in Yaoundé'],
  Lomé: ['in Lome', 'in Lomé'], Malé: ['in Malé'], "N'Djamena": ["in N'Djamena", 'in Ndjamena'],
  "St. George's": null, Pristina: ['in Pristina', 'in Prishtina'],
}
const phrasesOf = (name) => {
  const T = KIND === 'countries' ? COUNTRY : CAPITAL
  const list = name in T ? T[name] : ['in ' + name]
  return list
}

async function query(phrases) {
  const url = 'https://books.google.com/ngrams/json?year_start=2015&year_end=2019&corpus=en&smoothing=0&case_insensitive=false&content=' + encodeURIComponent(phrases.join(','))
  for (let k = 0; k < 8; k++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) })
      if (r.ok) return r.json()
      console.error('  ' + r.status + ', waiting')
    } catch { console.error('  network error, waiting') }
    await sleep(5000 * (k + 1))
  }
  throw new Error('failed: ' + phrases.join(','))
}

;(async () => {
  const all = [...new Set(items.flatMap((it) => phrasesOf(it.name) ?? []))]
  const freq = new Map()
  for (let i = 0; i < all.length; i += 10) {
    const batch = all.slice(i, i + 10)
    const j = await query(batch)
    for (const r of j) freq.set(r.ngram.replace(/ - /g, '-'), r.timeseries.reduce((a, b) => a + b, 0) / r.timeseries.length)
    await sleep(1500)
  }
  const out = items.map((it) => {
    const ph = phrasesOf(it.name)
    return { name: it.name, phrases: ph, books: ph ? ph.reduce((s, p) => s + (freq.get(p) ?? 0), 0) : null }
  })
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
  const zero = out.filter((o) => o.books === 0)
  console.log(`${out.length} answers; ${out.filter((o) => o.books === null).length} left out on purpose; ${zero.length} never found in books:`, zero.map((z) => z.name).join(', ') || 'none')
})().catch((e) => { console.error(e); process.exit(1) })
