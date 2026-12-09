// "For Singaporeans :)" (the owner, 8 Dec 2026): the complete answer list of every question, from
//   heads.cjs        the best-known answers, typed by hand (they decide the Common and Uncommon answers; a line ending in "?" counts
//                    only if a source has it too)
//   govsg/           the government's own registers on data.gov.sg (Singapore Open Data Licence): hawker centres, schools, preschools,
//                    parks, hotels, attractions, monuments, historic sites, bridges, clinics, subzones, constituencies, bus services
//   osm/             every named OpenStreetMap element in Singapore (ODbL), from osmdump.cjs
//   Wikidata         through QLever (CC0), one query per question
//   GeoNames SG      (CC BY 4.0) old place names, islands, reefs, rivers, reservoirs
//   ext/             GBIF species recorded in Singapore with their Wikidata names, Wiktionary's Singlish entries (sources.cjs)
// Rarity: the hand list first, then by fame (Wikipedia languages, number of outlets, being in an official register); the first
// 10 / 20 / 40 / 80 / 160 are Common to Legendary, the rest Mythic, as everywhere else.
//   node build.cjs [question...]     writes list-build/complete/sg/final/<question>.json and summary.txt
const fs = require('fs'), path = require('path')
const L = require('../lib.cjs')
const HEADS = require('./heads.cjs')
const SGDIR = 'C:/Users/weibi/minitude/list-build/complete/sg'
const OUT = path.join(SGDIR, 'final')
fs.mkdirSync(OUT, { recursive: true })
const key = L.key
const SG = 'wd:Q334'

// ---------- text helpers
const latin = (s) => typeof s === 'string' && /^[\p{Script=Latin}\p{N}\s'’.,()\-&/@+!:*#?]+$/u.test(s) && /\p{L}|\d/u.test(s) && s.length >= 1 && s.length <= 90
const SMALL = new Set(['of', 'the', 'and', 'at', 'by', 'in', 'on', 'for', 'to', 'de', 'la', 'di', 'bin', 'binte', 'bte', 'a'])
const KEEP_UPPER = new Set(['MRT', 'LRT', 'HDB', 'ITE', 'NUS', 'NTU', 'SMU', 'CHIJ', 'ACS', 'PCF', 'NTUC', 'MOE', 'SAFRA', 'YMCA', 'YWCA', 'RC', 'CC', 'II', 'III', 'IV', 'UOB', 'OCBC', 'DBS', 'SIA', 'ABC', 'NEX', 'JEM', 'IMM', 'ION', 'PCN', 'AMK', 'CTE', 'PIE', 'AYE', 'ECP', 'BKE', 'KJE', 'SLE', 'TPE', 'KPE', 'MCE', 'SGH', 'TTSH', 'NUH', 'KKH', 'PTE', 'LTD', 'MK', 'KN', 'CHAS', 'GP'])
function titleCase(s) {
  if (!s || /[a-z]/.test(s)) return s // already mixed case
  return s.toLowerCase().split(/(\s+|-|\/|\(|\))/).map((w, i) => {
    if (!/[a-z]/.test(w)) return w
    if (KEEP_UPPER.has(w.toUpperCase())) return w.toUpperCase()
    if (i > 0 && SMALL.has(w)) return w
    return w.replace(/^(['’]?)([a-z])/, (_, q, c) => q + c.toUpperCase()).replace(/(['’])S\b/, '$1s').replace(/\bMc([a-z])/, (_, c) => 'Mc' + c.toUpperCase())
  }).join('').replace(/\bSt\.? /g, 'St ').replace(/^(.)/, (c) => c.toUpperCase())
}
const clean = (s) => (s ?? '').replace(/\s+/g, ' ').replace(/^[\s"'“”]+|[\s"'“”,]+$/g, '').trim()
const splitTag = (v) => (v ?? '').split(';').map(clean).filter(Boolean)

// ---------- the answer list of one question
class List {
  constructor(q) { this.q = q; this.items = []; this.byKey = new Map() }
  find(names) { for (const n of names) { const k = key(n); if (k && this.byKey.has(k)) return this.byKey.get(k) } }
  // add one thing under its name and other ways to write it; sig = how well known; src = where it came from
  add(name, aliases = [], { sig = 0, src = '', head = null } = {}) {
    name = clean(name); if (!name || !latin(name)) return null
    if (this.q.skip && this.q.skip(name)) return null
    const fix = this.q.rename ? this.q.rename(name) : name; if (!fix) return null; name = fix
    const all = [name, ...aliases.map(clean).filter((a) => latin(a) && a.length >= 1)]
    const variants = new Set(all); for (const n of all) for (const v of (this.q.variants ? this.q.variants(n) : [])) if (v && latin(v)) variants.add(clean(v))
    let it = this.find([name]) ?? this.find([...variants])
    if (!it) { it = { name, aliases: [], sig: 0, srcs: new Set(), head }; this.items.push(it) }
    if (head != null && (it.head == null || head < it.head)) it.head = head
    it.sig = Math.max(it.sig, sig); if (src) it.srcs.add(src)
    for (const v of variants) { const k = key(v); if (!k || k.length < 1) continue; if (!this.byKey.has(k)) { this.byKey.set(k, it); if (key(it.name) !== k) it.aliases.push(v) } }
    return it
  }
}

// ---------- sources
const gov = (id) => {
  const f = fs.readdirSync(path.join(SGDIR, 'govsg')).find((x) => x.startsWith(id)); if (!f) { console.error('  no data.gov.sg file ' + id); return [] }
  const t = fs.readFileSync(path.join(SGDIR, 'govsg', f), 'utf8')
  if (f.endsWith('.geojson')) return JSON.parse(t).features.map((x) => {
    const p = { ...x.properties }
    if (p.Description) for (const m of p.Description.matchAll(/<th>([^<]*)<\/th>\s*<td>([^<]*)<\/td>/g)) p[m[1]] = m[2]
    return p
  })
  const rows = []; const lines = t.split(/\r?\n/).filter(Boolean)
  const parse = (l) => { const out = []; let cur = '', q = false; for (const c of l) { if (c === '"') q = !q; else if (c === ',' && !q) { out.push(cur); cur = '' } else cur += c } out.push(cur); return out }
  const head = parse(lines[0]); for (const l of lines.slice(1)) { const v = parse(l); rows.push(Object.fromEntries(head.map((h, i) => [h, v[i]]))) }
  return rows
}
const osmCache = new Map()
function osm(piece) {
  if (!osmCache.has(piece)) { const f = path.join(SGDIR, 'osm', piece + '.json'), fb = path.join(SGDIR, 'osm', piece + '.fallback.json'); osmCache.set(piece, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fs.existsSync(fb) ? (console.error('  OpenStreetMap piece ' + piece + ': the earlier partial copy'), JSON.parse(fs.readFileSync(fb, 'utf8'))) : (console.error('  no OpenStreetMap piece ' + piece), [])) }
  return osmCache.get(piece)
}
// names of the OpenStreetMap elements that pass `test`, with how many elements carry each name (outlets of a chain)
function osmNames(pieces, test) {
  const m = new Map()
  for (const p of pieces) for (const e of osm(p)) {
    const t = e.tags ?? {}; if (!test(t)) continue
    let name = clean(t['name:en'] && latin(t['name:en']) ? t['name:en'] : t.name); if (!latin(name)) name = clean(t['name:en']); if (!latin(name)) continue
    const aliases = [t.name, t['alt_name'], t['old_name'], t['official_name'], t['short_name'], t['loc_name'], t['name:en'], t['name:ms']].flatMap(splitTag).filter((a) => latin(a) && a !== name)
    const k = key(name); const o = m.get(k) ?? { name, aliases: new Set(), n: 0, brand: t.brand }
    o.n++; for (const a of aliases) o.aliases.add(a); m.set(k, o)
  }
  return [...m.values()]
}
let geoRows = null
function geonames(codes) {
  if (!geoRows) {
    const { execSync } = require('child_process')
    geoRows = execSync('unzip -p C:/Users/weibi/minitude/list-build/geonames/SG.zip SG.txt', { maxBuffer: 1e8 }).toString().split('\n').filter(Boolean).map((l) => l.split('\t'))
  }
  return geoRows.filter((f) => codes.includes(f[7])).map((f) => ({ name: f[1], aliases: [f[2], ...(f[3] ? f[3].split(',') : [])].filter((a) => latin(a) && a !== f[1]) }))
}
async function sq(query, vars) {
  try {
    const j = await L.get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query), { headers: { Accept: 'application/sparql-results+json' }, tries: 3, wait: 30000 })
    return j.results.bindings.map((r) => vars.map((v) => { const x = r[v]; if (!x) return null; const val = x.value.replace('http://www.wikidata.org/entity/', ''); return x['xml:lang'] ? { v: val, lang: x['xml:lang'] } : val }))
  } catch (e) {
    console.error('  query service failed (' + e.message.slice(0, 60) + '), asking QLever')
    const rows = []; await L.qlever(query, (r) => rows.push(r)); return rows
  }
}
// Wikidata: label, English other names and how many Wikipedias have an article, of every item matching the pattern
async function wd(pattern, { minLinks = 0 } = {}) {
  const rows = []
  for (const r of await sq(`SELECT ?item (SAMPLE(?l) AS ?label) (SAMPLE(?lm) AS ?mul) (GROUP_CONCAT(DISTINCT ?a; SEPARATOR="|") AS ?alts) (MAX(?s) AS ?links) WHERE {
    { SELECT DISTINCT ?item WHERE { ${pattern} } }
    OPTIONAL { ?item rdfs:label ?l . FILTER(LANG(?l) = "en") }
    OPTIONAL { ?item rdfs:label ?lm . FILTER(LANG(?lm) = "mul") }
    OPTIONAL { ?item skos:altLabel ?a . FILTER(LANG(?a) = "en") }
    OPTIONAL { ?item wikibase:sitelinks ?s }
  } GROUP BY ?item`, ['item', 'label', 'mul', 'alts', 'links'])) {
    const v = (x) => (x && typeof x === 'object' ? x.v : x)
    const label = v(r[1]) ?? v(r[2]); if (!label) continue
    const links = Number(v(r[4]) ?? 0); if (links < minLinks) continue
    rows.push({ qid: r[0], name: label, aliases: (v(r[3]) ?? '').split('|').filter(Boolean), links })
  }
  return rows
}
const K = (ids, labels = []) => `{ VALUES ?k { ${ids.map((x) => 'wd:' + x).join(' ')} } } UNION { VALUES ?kl { ${labels.map((l) => JSON.stringify(l) + '@en').join(' ')} } ?k rdfs:label ?kl . }`
// never answers: vulgar words, sexual words and slurs about ethnic groups or sexuality (Wiktionary's labels, checked by hand)
const NOT_SAID = new Set(["ah neh","ah kua","apu neh neh","ah pu neh neh","ang moh kau","ang moh kui","ang moh sai","butoh","chee bye","chee bai","cheebai","cheebye","cheeko pek","cheese pie","diu lei","du lan","jakun","half fuck","half-fuck","hong kan","hong gan","kan ni na","KNN","KNNB","kanasai","kenasai","kena sai","kan ni na bu","kan ni na bu chao chee bye","KNNBCCB","kan ni na beh chao chee bye","kan ni na beh","kan ni na bu chao chee bai","lanjiao","lan jiao","pondan","pundeh","shag","sohai","tiko pek","Ah Tiong","ah pui","Ah Huay","air stewardess","yuandebunengna","banana","Bangla","AMDK","cibai","Cheena","Chinese helicopter","chao chee bye","coconut","eh Tiong","fuck","Four Floors of Whores","fuck someone upside down","horn","Jap","Keling","Mat","Mangkali","Mothershit","PRC","sarong party girl","SPG","singkek","Shitney","sai","minah","cock","cock up","ang moh tua kee","lanpa","ka ni na","nabeh","na beh","puki","pukimak","kanina","jibai","chibai","ccb","lj","tiong","ah gua"].map((x) => key(x)))
const ext = (f) => { const p = path.join(SGDIR, 'ext', f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : (console.error('  missing ' + f), []) }

// ---------- other ways to write a name
const ROAD_ABBR = [['Road', 'Rd'], ['Street', 'St'], ['Avenue', 'Ave'], ['Drive', 'Dr'], ['Crescent', 'Cres'], ['Jalan', 'Jln'], ['Lorong', 'Lor'], ['Bukit', 'Bt'], ['Upper', 'Upp'], ['Tanjong', 'Tg'], ['Kampong', 'Kg'], ['Central', 'Ctrl'], ['North', 'Nth'], ['South', 'Sth'], ['Place', 'Pl'], ['Close', 'Cl'], ['Terrace', 'Ter'], ['Square', 'Sq'], ['Industrial', 'Ind'], ['Expressway', 'Expwy'], ['Garden', 'Gdn'], ['Gardens', 'Gdns'], ['Heights', 'Hts'], ['Park', 'Pk'], ['Walk', 'Wk'], ['Link', 'Lk'], ['Grove', 'Gr'], ['Hill', 'Hl']]
function roadForms(n) {
  const out = []
  let full = n, short = n
  for (const [f, s] of ROAD_ABBR) { full = full.replace(new RegExp(`\\b${s}\\b\\.?`, 'g'), f); short = short.replace(new RegExp(`\\b${f}\\b`, 'g'), s) }
  out.push(full, short)
  const amk = full.replace(/\bAng Mo Kio\b/, 'AMK').replace(/\bToa Payoh\b/, 'TPY').replace(/\bChoa Chu Kang\b/, 'CCK'); if (amk !== full) out.push(amk)
  return out
}
const SAINT = (n) => [n.replace(/\bSaint\b/g, 'St'), n.replace(/\bSt\.? (?=[A-Z])/g, 'Saint '), n.replace(/\bSt\. /g, 'St ')]
const AT = (n) => [n.replace(/\s*@\s*/g, ' at '), n.replace(/\s+at\s+/g, ' @ ')]
const strip = (re) => (n) => { const s = n.replace(re, '').trim(); return s && s !== n && s.length >= 3 ? [s] : [] }
const schoolForms = (n) => {
  const out = [...SAINT(n)]
  for (const x of [n, ...out]) {
    out.push(x.replace(/ Primary School\b/, ' Primary'), x.replace(/ Primary School\b/, ' Pri'), x.replace(/ Secondary School\b/, ' Secondary'), x.replace(/ Secondary School\b/, ' Sec'), x.replace(/ Secondary School\b/, ' Sec Sch'), x.replace(/ Junior College\b/, ' JC'), x.replace(/ Polytechnic\b/, ' Poly'), x.replace(/ High School\b/, ' High'), x.replace(/ School\b$/, ''), x.replace(/ International School\b/, ' International'))
  }
  return out.filter((x) => x !== n && x.split(' ').length >= 2)
}

// ---------- junk that is never an answer (names of parts of things, generic labels)
const GENERIC = /^(blk|block|car ?park|carpark|multi[- ]storey car ?park|toilet|public toilet|pavilion|shelter|bin centre|guard ?house|substation|electrical substation|playground|fitness corner|exercise corner|staircase|lift|entrance|exit|drop[- ]off|loading bay|bus stop|taxi stand|bicycle parking|void deck|covered walkway|link bridge|linkway|tower [a-z0-9]|level \d|lobby [a-z0-9]|unnamed|no name|untitled|test)\b/i
const NUMERIC = /^[\d\s\-/#A-Z]{1,6}$/ // "123", "12A", "Blk 4"

// ---------- the questions
const isSchoolName = (n) => !/policy studies|research|think tank/i.test(n) && /(primary|secondary|school|college|institut|polytechnic|universit|\bITE\b|academy|high\b|junior|convent|seminary|madrasah|madrasa)/i.test(n) && !/^(blk|block)\b|\bhall\b|lecture|^block|car ?park|canteen|tuition|enrichment|learning cent|student care|driving|swim|music school|dance|art studio|cooking|language cent|kindergarten|preschool|child ?care|playgroup|montessori|childcare|infant/i.test(n)
const restaurantTest = (t) => /^(restaurant|cafe|fast_food|ice_cream|food_court)$/.test(t.amenity ?? '') || /^(bakery|pastry|confectionery|coffee|tea|beverages)$/.test(t.shop ?? '') || t.cuisine === 'bubble_tea'
// questions the owner removed (8 Dec 2026); their recipes stay below for reference
const REMOVED = new Set(['sg-constituency', 'sg-agency', 'sg-celebrity', 'sg-childhood-game']) // sg-celebrity: split into sg-singer, sg-actor and sg-actress (owner, 9 Dec 2026)
const Q = [
  { id: 'sg-road', cat: 'Places', prompt: 'Name a road or street in Singapore.', rules: 'Any named road, street, avenue, drive, lorong, jalan, link or expressway in Singapore, past or present (Orchard Road, Lorong 6 Toa Payoh, Jalan Besar, PIE). Short forms count (Rd, Ave, Jln, Lor, Bt).',
    variants: roadForms, skip: (n) => GENERIC.test(n) || /\b(slip road|exit|entrance|car ?park|service road|footpath|park connector|cycl|walkway|staircase|bridge$|flyover|underpass|tunnel)\b/i.test(n) || /^\d/.test(n),
    async fill(a) {
      for (const o of osmNames(['highway'], (t) => /^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|service|pedestrian|road|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$/.test(t.highway) && (t.highway !== 'service' || /\b(road|street|avenue|drive|lorong|jalan|lane|crescent|close|walk|way|link|place|terrace|rise|view|hill|park|circle|loop|grove|green|vale|heights|gardens?)\b/i.test(t.name ?? ''))))
        a.add(o.name, [...o.aliases], { sig: Math.min(o.n, 60), src: 'OpenStreetMap' })
      for (const r of gov('d_17f5382f')) if (r.street) a.add(titleCase(r.street), [], { sig: 5, src: 'HDB' })
      for (const r of gov('d_9606da8c')) if (/\b(road|street|avenue|lane|drive|jalan|lorong|way|quay|walk|terrace|hill|crescent|place)\b/i.test(r.NAME ?? '')) a.add(r.NAME, [], { sig: 20, src: 'Street and Places' })
      for (const r of await wd(`?item wdt:P31/wdt:P279* wd:Q83620 . ?item wdt:P17 ${SG} .`)) a.add(r.name, r.aliases, { sig: 40 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-neighbourhood', cat: 'Places', prompt: 'Name a neighbourhood, estate or town in Singapore.', rules: 'Any HDB town, planning area, subzone, estate, kampung or neighbourhood of Singapore, past or present (Ang Mo Kio, Tiong Bahru, Holland Village, Kampong Glam, Punggol). Old kampung names count.',
    variants: (n) => [n.replace(/\bKampong\b/, 'Kampung'), n.replace(/\bKampung\b/, 'Kampong'), n.replace(/ (Estate|New Town|Town|Village)$/, '')],
    skip: (n) => GENERIC.test(n) || /\b(blk|block|zone \d|precinct|rc$|residents|condo|tower|apartment|hall|camp|industrial park|business park|airbase|base|madrasah|school|church|temple|mosque|masjid|hospital|cemetery)\b/i.test(n),
    async fill(a) {
      for (const r of gov('d_4765db0e')) a.add(titleCase(r.PLN_AREA_N), [], { sig: 80, src: 'URA' })
      for (const r of gov('d_448eb946')) a.add(titleCase(r.PLN_AREA_N), [], { sig: 60, src: 'URA 1998' })
      for (const id of ['d_8594ae9f', 'd_226caccec']) for (const r of gov(id)) a.add(titleCase(r.SUBZONE_N), [], { sig: 30, src: 'URA subzones' })
      for (const r of gov('d_9606da8c')) if (!/\b(road|street|avenue|lane|drive|bridge|building|hotel|library|school|church|temple|mosque|park|market|cinema|theatre|hospital|station)\b/i.test(r.NAME ?? '')) a.add(r.NAME, [], { sig: 20, src: 'Street and Places' })
      for (const o of osmNames(['place'], (t) => /^(suburb|neighbourhood|quarter|town|village|hamlet|locality|city_block)$/.test(t.place))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const g of geonames(['PPL', 'PPLX', 'PPLL', 'LCTY', 'EST', 'AREA', 'PPLA', 'PPLC', 'PPLH', 'PPLQ'])) a.add(g.name, g.aliases, { sig: 5, src: 'GeoNames' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q123705', 'Q188509', 'Q486972'], ['neighborhood', 'suburb', 'village', 'planning area of Singapore', 'subzone of Singapore', 'new town', 'housing estate', 'kampong'])}`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-mrt', cat: 'Transport', prompt: 'Name an MRT or LRT station.', rules: 'Any MRT or LRT station in Singapore, open, being built or announced (Dhoby Ghaut, Jurong East, Punggol Coast, Fernvale). Station codes count (NS24, EW13).',
    rename: (n) => n.replace(/\s+(MRT|LRT|MRT\/LRT|railway|rail|metro)?\s*station\b.*$/i, '').replace(/,\s*Singapore$/i, '').replace(/\s+(MRT|LRT)$/i, '').trim() || null,
    variants: (n) => /\b(MRT|LRT|station)\b/i.test(n) || /^[A-Z]{2}\d{1,2}$/i.test(n) ? [] : [n + ' MRT', n + ' MRT station', n + ' LRT', n + ' station'],
    skip: (n) => n.length < 3 || /^[A-Z]{2}\d{1,2}$/i.test(n) || /\b(exit|entrance|depot|bus|interchange|terminal|checkpoint|ktm|woodlands train checkpoint|tanjong pagar railway)\b/i.test(n),
    async fill(a) {
      for (const r of gov('d_2c06c9fe')) if (r.NAME) a.add(titleCase(r.NAME), [], { sig: 50, src: 'URA rail stations' })
      for (const o of osmNames(['railway', 'public_transport'], (t) => (t.railway === 'station' || t.public_transport === 'station') && /subway|light_rail|monorail/.test((t.station ?? '') + (t.subway ? 'subway' : '') + (t.light_rail ? 'light_rail' : '') + (t.network ?? '').replace(/MRT/, 'subway').replace(/LRT/, 'light_rail'))))
        a.add(o.name, [...o.aliases], { sig: 30, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q928830 wd:Q22808404 wd:Q1311958 }`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 5, src: 'Wikidata' })
      // station codes
      for (const r of await sq(`SELECT ?l ?code WHERE { ?item wdt:P17 ${SG} . ?item wdt:P296 ?code . ?item wdt:P31/wdt:P279* wd:Q55488 . ?item rdfs:label ?l . FILTER(LANG(?l) = "en") }`, ['l', 'code'])) {
        const it = a.find([a.q.rename(r[0]?.v ?? r[0]) ?? '']); const c = (r[1]?.v ?? r[1] ?? '').toUpperCase(); if (it && /^[A-Z]{2}\d{1,2}$/.test(c)) { const k = key(c); if (!a.byKey.has(k)) { a.byKey.set(k, it); it.aliases.push(c) } }
      }
    } },
  { id: 'sg-bus-service', cat: 'Transport', prompt: 'Name a bus service number in Singapore.', rules: 'Any public bus service number, past or present, with its letter if it has one (14, 190, 7B, 858, NR5, CT18). Night services and City Direct services count.',
    rename: (n) => n.toUpperCase().replace(/\s+/g, '').replace(/^(SERVICE|BUS)/, ''), skip: (n) => !/^[A-Z]{0,4}\d{1,3}[A-Z]{0,2}$/i.test(n.replace(/\s+/g, '')),
    async fill(a) {
      for (const e of osm('busroute')) { const r = e.tags?.ref; if (r) for (const x of splitTag(r)) a.add(x, [], { sig: /^\d+$/.test(x) ? 20 : /^\d+[A-Z]$/.test(x) ? 10 : 5, src: 'OpenStreetMap' }) }
      for (const r of gov('d_93a768ea')) for (const v of Object.values(r)) if (/^[A-Z]{0,4}\d{1,3}[A-Z]?$/.test(clean(v))) a.add(clean(v), [], { sig: 20, src: 'LTA' })
      // the numbers players remember: low trunk numbers first
      for (const it of a.items) if (it.head == null && /^\d+$/.test(it.name)) it.sig += Math.max(0, 30 - Math.floor(Number(it.name) / 40))
    } },
  { id: 'sg-hawker-centre', cat: 'Food', prompt: 'Name a hawker centre, market or food centre in Singapore.', rules: 'Any hawker centre, food centre, wet market, food court or coffee shop with a name, past or present (Maxwell, Lau Pa Sat, Old Airport Road, Tekka Centre, Chomp Chomp).',
    variants: (n) => [n.replace(/\s+(Market (and|&) Food Centre|Market & Hawker Centre|Food Centre|Hawker Centre|Market|Food Village|Makan Place|Food Court|Coffee ?Shop|Eating House)$/i, ''), n.replace(/&/g, 'and'), n.replace(/\bBlk\.? /i, 'Block ')].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n) && !/^blk \d/i.test(n),
    async fill(a) {
      for (const r of gov('d_68a42f09')) a.add(r.name_of_centre, [], { sig: 60, src: 'NEA' })
      for (const r of gov('d_a57a245b')) a.add(r.NAME_OF_CENTRE, [], { sig: 50, src: 'NEA' })
      for (const r of gov('d_4a086da0')) a.add(r.NAME, [titleCase(r.ADDRESSBUILDINGNAME)].filter(Boolean), { sig: 50, src: 'NEA' })
      for (const o of osmNames(['amenity'], (t) => (/^(food_court|marketplace|restaurant|cafe|fast_food)$/.test(t.amenity) && /\b(eating house|coffee ?shop|coffeeshop|kopitiam|food ?court|food cent(re|er)|hawker|food house|canteen|food village|makan place|market|food hub|food junction|food loft|food republic|koufu|foodfare|kimly|food place|food paradise|food garden|food street|food haven)\b/i.test(t.name ?? ''))))
        a.add(o.name, [...o.aliases], { sig: Math.min(o.n * 3, 40), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K([], ['hawker centre', 'marketplace', 'food court', 'wet market', 'food centre'])}`)) a.add(r.name, r.aliases, { sig: 40 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-food', cat: 'Food', prompt: 'Name a dish, snack or drink you can get in Singapore.', rules: 'Any local dish, hawker food, kueh, dessert, snack or drink of Singapore, including the Malay, Chinese, Indian, Peranakan and Eurasian dishes sold here (chicken rice, laksa, kaya toast, chwee kueh, bandung, teh tarik).',
    variants: (n) => [n.replace(/\bkueh\b/i, 'kuih'), n.replace(/\bkuih\b/i, 'kueh'), n.replace(/\bkway\b/i, 'kuay'), n.replace(/\bmee\b/i, 'mi'), n.replace(/^Singapore[- ]style /i, ''), n.replace(/^Singapore /i, '')],
    skip: (n) => /^(daftar|senarai|list|category)|(fallopian|kedai|coffee shop|eating house|stock exchange|company|restaurant|airlines|^list of|cuisine|brand|^singapore$|holdings|pte|limited|ltd|corporation|association|hawker centre|food centre|festival|museum|cookbook|chef|television|series|film)/i.test(n),
    async fill(a) {
      const cats = []
      for (const r of await sq(`SELECT ?c WHERE { VALUES ?t { "Category:Singaporean cuisine"@en "Category:Malaysian cuisine"@en "Category:Peranakan cuisine"@en "Category:Singaporean desserts"@en "Category:Malaysian desserts"@en "Category:Singaporean snack foods"@en "Category:Malaysian snack foods"@en "Category:Singaporean drinks"@en "Category:Malaysian drinks"@en "Category:Kuih"@en "Category:Singaporean noodle dishes"@en "Category:Malaysian noodle dishes"@en "Category:Malaysian rice dishes"@en "Category:Malaysian soups"@en } ?c rdfs:label ?t }`, ['c', 't'])) cats.push({ q: r[0], label: r[1]?.v ?? r[1] })
      for (const c of cats) {
        const m = await L.categoryItems(c.q, /Singapore|Peranakan|Kuih/.test(c.label ?? '') ? 2 : 1); const labels = await L.labelsOf([...m.keys()])
        for (const [, l] of labels) a.add(l.en ?? l.names[0], (l.names ?? []).slice(0, 6), { sig: 20, src: 'Wikipedia categories' })
      }
      for (const r of await wd(`?item wdt:P2012 ?c . VALUES ?cl { "Singaporean cuisine"@en "Malaysian cuisine"@en "Peranakan cuisine"@en "Malay cuisine"@en } ?c rdfs:label ?cl .`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 5, src: 'Wikidata' })
      for (const r of await wd(`?item wdt:P495 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q746549 wd:Q2095 wd:Q40050 wd:Q182940 } `)) a.add(r.name, r.aliases, { sig: 20 + r.links * 5, src: 'Wikidata' })
    } },
  { id: 'sg-mall', cat: 'Places', prompt: 'Name a shopping mall in Singapore.', rules: 'Any shopping mall, centre, plaza or complex in Singapore, past or present (ION Orchard, VivoCity, Jurong Point, Peninsula Plaza, Sim Lim Square).',
    variants: (n) => [n.replace(/\s+(Shopping Centre|Shopping Mall|Mall|Shopping Complex)$/i, ''), ...AT(n)].filter((x) => x.length >= 3),
    skip: (n) => GENERIC.test(n) || /\b(final|cup|festival|award|carpark|car park|lift lobby|atrium|tower [a-z0-9]$|service cent(re|er)|data cent(re|er)|family service|motor|showroom|honda|toyota|bmw|mercedes|warehouse|logistics)\b|^blk\b/i.test(n),
    async fill(a) {
      for (const o of osmNames(['shop', 'building', 'landuse'], (t) => t.shop === 'mall' || t.shop === 'department_store' || ((t.building === 'retail' || t.landuse === 'retail') && /\b(mall|plaza|centre|center|square|point|city|complex|junction|hub|galleria|arcade|walk|place|xchange|gateway|central)\b/i.test(t.name ?? ''))))
        a.add(o.name, [...o.aliases], { sig: 10 + Math.min(o.n, 10), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q11315 wd:Q216107 wd:Q31374404 }`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-school', cat: 'Places', prompt: 'Name a school in Singapore.', rules: 'Any primary or secondary school, junior college, polytechnic, ITE, university or international school in Singapore, current or former (Raffles Institution, Nanyang Primary, Temasek Poly, NUS). Short forms count (Pri, Sec, JC, Poly).',
    variants: schoolForms, skip: (n) => GENERIC.test(n) || !isSchoolName(n),
    async fill(a) {
      for (const r of gov('d_688b934f')) a.add(titleCase(r.school_name), [], { sig: 40, src: 'MOE' })
      for (const o of osmNames(['amenity'], (t) => /^(school|college|university)$/.test(t.amenity))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q2385804 .`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-park', cat: 'Nature', prompt: 'Name a park or nature reserve in Singapore.', rules: 'Any park, garden, nature reserve, nature park, park connector or reservoir park in Singapore (Bishan-Ang Mo Kio Park, Gardens by the Bay, MacRitchie, Sungei Buloh, East Coast Park).',
    rename: (n) => n.replace(/\s+PG$/i, ' Playground'),
    variants: (n) => [n.replace(/\s+(Park|Nature Park|Nature Reserve|Gardens?)$/i, ''), n.replace(/ Park Connector$/i, ' PCN'), n.replace(/-/g, ' ')].filter((x) => x.length >= 5),
    skip: (n) => GENERIC.test(n) || /(residents|\bRC\b|playground|car ?park|fitness|community garden|allotment|roof ?garden|sky ?garden|rooftop|\bblk\b|\bzone \d)/i.test(n) || !/(park|garden|reserve|connector|green|wetland|forest|nature|grove|hill|beach|reservoir|trail|loop|corridor|ridge|marsh|mangrove|boardwalk|walk|woods|lawn|plain|padang|barrage|point|eco|waterway|lake)/i.test(n),
    async fill(a) {
      for (const r of gov('d_77d7ec97')) a.add(titleCase(r.NAME), [], { sig: r.N_RESERVE ? 60 : 30, src: 'NParks' })
      for (const r of gov('d_0542d48f')) a.add(titleCase(r.NAME), [], { sig: 30, src: 'NParks' })
      for (const r of gov('d_99b71f5d')) a.add(r.NAME, [], { sig: 40, src: 'NParks' })
      for (const r of gov('d_a69ef897')) { if (r.PARK) a.add(r.PARK, [], { sig: 20, src: 'NParks park connectors' }); if (r.PCN_LOOP) a.add(r.PCN_LOOP, [], { sig: 15, src: 'NParks park connectors' }) }
      for (const id of ['d_6924f927', 'd_7ff35fdc', 'd_733308e4']) for (const r of gov(id)) if (r.TEXTSTRING) a.add(titleCase(r.TEXTSTRING.replace(/\s+/g, ' ')), [], { sig: 20, src: 'URA' })
      for (const o of osmNames(['leisure', 'boundary'], (t) => /^(park|nature_reserve|garden)$/.test(t.leisure) || t.boundary === 'protected_area' || t.boundary === 'national_park')) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q22698 wd:Q179049 wd:Q1107656 wd:Q473972 wd:Q167346 }`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-condo', cat: 'Places', prompt: 'Name a condo or housing estate in Singapore.', rules: 'Any condominium, executive condominium, private estate or named housing development in Singapore, past or present (The Sail, Reflections at Keppel Bay, d\'Leedon, Costa Del Sol, SkyVille@Dawson).',
    variants: (n) => [...AT(n), n.replace(/^The /, ''), n.replace(/\s+(Condominium|Condo|Residences?|Estate)$/i, '')].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n) || NUMERIC.test(n) || /(hall of residence|^blk|^block|hostel|dormitor|^house$|\bhdb\b|\bmsc[pf]\b|^tower [a-z0-9]|^residence \d|^\d|\bblock [a-z0-9]$|hall \d|student|staff quarters|quarters$|^residential$|^apartments?$|^condominium$|\bzone \d)/i.test(n),
    async fill(a) {
      for (const o of osmNames(['landuse', 'building'], (t) => t.landuse === 'residential' || /^(apartments|residential|condominium|terrace|semidetached_house|house)$/.test(t.building ?? '') && !/^(house)$/.test(t.building ?? '') || t.residential === 'condominium'))
        a.add(o.name, [...o.aliases], { sig: Math.min(o.n, 10), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q11755880', 'Q13402009'], ['condominium', 'executive condominium', 'housing estate', 'apartment complex'])}`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-worship', cat: 'Places', prompt: 'Name a temple, mosque, church or other place of worship in Singapore.', rules: 'Any named temple, mosque, church, cathedral, gurdwara, synagogue or other place of worship in Singapore, past or present (Thian Hock Keng, Sultan Mosque, Sri Mariamman Temple, St Andrew\'s Cathedral, Kong Meng San).',
    variants: (n) => { const m = /^Masjid (.+)$/.exec(n); return [...SAINT(n), ...(m ? [m[1] + ' Mosque'] : []), n.replace(/ (Temple|Church|Mosque)$/, '')].filter((x) => x.length >= 6) },
    skip: (n) => GENERIC.test(n) || /^(church|temple|mosque|chapel|shrine|altar|surau|prayer room|columbarium|place of worship)$/i.test(n),
    async fill(a) {
      for (const o of osmNames(['amenity'], (t) => t.amenity === 'place_of_worship')) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q1370598 .`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-hotel', cat: 'Places', prompt: 'Name a hotel in Singapore.', rules: 'Any hotel, resort, hostel or capsule hotel in Singapore, past or present (Raffles Hotel, Marina Bay Sands, Fullerton, Hotel 81). The chain\'s name alone counts if it has a hotel here.',
    variants: (n) => [n.replace(/\s+Singapore$/i, ''), n.replace(/^Hotel (.+)$/, '$1 Hotel'), n.replace(/ Hotel$/, ''), n.replace(/\s*\(.*\)$/, '')].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n) || /\b(car ?park|restaurant|bar|lounge|ballroom|spa|pool)$/i.test(n),
    async fill(a) {
      for (const r of gov('d_654e22f1')) a.add(r.NAME, [], { sig: 30, src: 'Hotels Licensing Board' })
      for (const o of osmNames(['tourism'], (t) => /^(hotel|hostel|motel|guest_house|resort)$/.test(t.tourism))) a.add(o.name, [...o.aliases, ...(o.brand ? [o.brand] : [])], { sig: 10 + Math.min(o.n, 10), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q27686 .`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-island', cat: 'Nature', prompt: 'Name an island of Singapore.', rules: 'Any island, islet, shoal or reef of Singapore, past or present, including islands later joined to others by reclamation (Sentosa, Pulau Ubin, Pulau Tekong, St John\'s Island, Pedra Branca).',
    variants: (n) => { const m = /^Pulau (.+)$/.exec(n); return [...SAINT(n), ...(m ? [m[1], m[1] + ' Island'] : []), n.replace(/ Island$/, '')].filter((x) => x.length >= 4) },
    skip: (n) => GENERIC.test(n) || /\b(jetty|lighthouse|ferry|terminal|beach|resort)$/i.test(n),
    async fill(a) {
      for (const r of gov('d_93e87f6b')) if (/(pulau|island|terumbu|beting|batu|reef|shoal)/i.test(r.TEXTSTRING ?? '')) a.add(titleCase(r.TEXTSTRING.replace(/\s+/g, ' ')), [], { sig: 30, src: 'URA' })
      for (const g of geonames(['ISL', 'ISLET', 'ISLS', 'RF', 'SHOL', 'RFC', 'ATOL'])) a.add(g.name, g.aliases, { sig: 20, src: 'GeoNames' })
      for (const o of osmNames(['place', 'natural'], (t) => /^(island|islet)$/.test(t.place) || /^(reef|shoal)$/.test(t.natural))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q23442 wd:Q207524 wd:Q184358 }`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-landmark', cat: 'Places', prompt: 'Name a landmark or tourist attraction in Singapore.', rules: 'Any attraction, museum, monument, memorial, historic site, statue or landmark in Singapore, past or present (Merlion, Marina Bay Sands, Haw Par Villa, Singapore Zoo, National Gallery).',
    variants: (n) => [n.replace(/^Former /, ''), n.replace(/\s+Singapore$/, ''), ...SAINT(n)].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n) || /^(viewpoint|attraction|monument|memorial|statue|sculpture|artwork|mural|bench|plaque|marker|information board|ruins?|pillbox|bunker|grave|tomb|cannon|well)(\s*\(.*\))?$/i.test(n) || /^(viewpoint|view point) \(/i.test(n),
    async fill(a) {
      for (const r of gov('d_0f2f4751')) if (r.PAGETITLE) a.add(r.PAGETITLE, [], { sig: 60, src: 'Singapore Tourism Board' })
      for (const r of gov('d_31e16b12')) a.add(r.NAME, [], { sig: 40, src: 'Historic sites' })
      for (const r of gov('d_b29c230e')) a.add(r.NAME, [], { sig: 50, src: 'National monuments' })
      for (const r of gov('d_39620e0a')) a.add(r.VENUE_NAME, [], { sig: 20, src: 'Theatres' })
      for (const o of osmNames(['tourism', 'historic'], (t) => /^(attraction|museum|gallery|theme_park|zoo|aquarium|artwork)$/.test(t.tourism) || (t.historic && !/^(boundary_stone|milestone)$/.test(t.historic)))) a.add(o.name, [...o.aliases], { sig: 5, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q570116 wd:Q33506 wd:Q4989906 wd:Q575759 wd:Q2319498 wd:Q358 wd:Q839954 wd:Q2065736 wd:Q179700 }`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
      for (const r of await wd(`?item wdt:P1435 ?h . ?item wdt:P17 ${SG} .`)) a.add(r.name, r.aliases, { sig: 40 + r.links * 10, src: 'Wikidata (heritage)' })
    } },
  { id: 'sg-famous-person', cat: 'People', prompt: 'Name a famous Singaporean.', rules: 'Any Singaporean, or anyone who made their name in Singapore, past or present: leaders, artists, athletes, scientists, business people, and well-known YouTubers, TikTok and Instagram creators, bloggers and DJs (Lee Kuan Yew, JJ Lin, Joseph Schooling, Xiaxue). People born in Singapore count.',
    variants: personForms, skip: (n) => NOT_PERSON.test(n) || /^Q\d+$/.test(n),
    async fill(a) { for (const r of await wd(`?item wdt:P31 wd:Q5 . { ?item wdt:P27 ${SG} } UNION { ?item wdt:P1532 ${SG} } UNION { ?item wdt:P19 ?b . ?b wdt:P17 ${SG} } ?item wikibase:sitelinks ?sl . FILTER(?sl >= 1)`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' }); for (const c of ext('sg-creators.json')) a.add(c.name, c.aliases, { sig: c.big ? 120 : 15, src: c.src }) } },
  { id: 'sg-celebrity', cat: 'People', prompt: 'Name a Singaporean singer, actor or actress.', rules: 'Any Singaporean singer, rapper, actor, actress or TV host, past or present, and well-known Singapore YouTubers and TikTok creators who perform in their videos (JJ Lin, Stefanie Sun, Fann Wong, Gurmit Singh, Taufik Batisah, Ryan Tan).',
    skip: (n) => NOT_PERSON.test(n), variants: personForms,
    async fill(a) { for (const r of await wd(`?item wdt:P31 wd:Q5 . { ?item wdt:P27 ${SG} } UNION { ?item wdt:P19 ?b . ?b wdt:P17 ${SG} } ?item wdt:P106 ?o . { ?o wdt:P279* wd:Q177220 } UNION { ?o wdt:P279* wd:Q33999 } UNION { VALUES ?o { wd:Q947873 wd:Q2405480 wd:Q10800557 wd:Q10798782 wd:Q2259451 } }`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' }); for (const c of ext('sg-creators.json')) if (/creator|hand list|rankings/.test(c.src)) a.add(c.name, c.aliases, { sig: c.big ? 120 : 15, src: c.src }) } },
  { id: 'sg-politician', cat: 'People', prompt: 'Name a Singaporean politician.', rules: 'Any Singaporean politician, past or present: Members of Parliament or of the Legislative Assembly, ministers, presidents, party leaders and election candidates (Lee Kuan Yew, Lawrence Wong, Pritam Singh, Halimah Yacob).',
    skip: (n) => NOT_PERSON.test(n), variants: personForms,
    async fill(a) { for (const r of await wd(`?item wdt:P31 wd:Q5 . { ?item wdt:P27 ${SG} . ?item wdt:P106 wd:Q82955 } UNION { ?item wdt:P39 ?p . ?p wdt:P1001 ${SG} . ?p rdfs:label ?pl . FILTER(LANG(?pl) = "en" && REGEX(?pl, "member|minister|president|speaker|mayor|parliament|assembly|secretary|councillor|legislative", "i") && !REGEX(?pl, "ambassador|high commissioner|consul|justice|judge|permanent secretary", "i")) } UNION { ?item wdt:P102 ?party . ?party wdt:P17 ${SG} }`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-athlete', cat: 'People', prompt: 'Name a Singaporean athlete.', rules: 'Any Singaporean sportsperson, past or present, in any sport (Joseph Schooling, Loh Kean Yew, Feng Tianwei, Fandi Ahmad, Yip Pin Xiu).',
    skip: (n) => NOT_PERSON.test(n), variants: personForms,
    async fill(a) { for (const r of await wd(`?item wdt:P31 wd:Q5 . { ?item wdt:P27 ${SG} } UNION { ?item wdt:P1532 ${SG} } { ?item wdt:P106/wdt:P279* wd:Q2066131 } UNION { ?item wdt:P641 ?sport }`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-tv', cat: 'Culture', prompt: 'Name a Singaporean TV show or Mediacorp drama.', rules: 'Any TV series, drama, sitcom, variety, game or reality show made in Singapore, past or present (Phua Chu Kang, The Little Nyonya, Under One Roof, Growing Up).',
    variants: (n) => [n.replace(/\s*\((TV series|Singaporean TV series|\d{4} TV series|television series)\)$/i, ''), n.replace(/ Pte Ltd$/, '')],
    rename: (n) => n.replace(/\s*\((Singaporean )?(TV|television) series\)$/i, '').replace(/\s*\(\d{4} (Singaporean )?(TV|television) series\)$/i, ''),
    async fill(a) { for (const r of await wd(`?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q15416 wd:Q5398426 } { ?item wdt:P495 ${SG} } UNION { ?item wdt:P449 ?n . ?n wdt:P17 ${SG} } UNION { ?item wdt:P449 ?n . ?n wdt:P127* ?mc . ?mc rdfs:label "Mediacorp"@en }`)) a.add(r.name, r.aliases, { sig: 10 + r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-film', cat: 'Culture', prompt: 'Name a Singaporean film.', rules: 'Any feature film made in Singapore or by a Singaporean production, past or present (Ah Boys to Men, Money No Enough, I Not Stupid, Ilo Ilo). Crazy Rich Asians is American, so it does not count.',
    rename: (n) => n.replace(/\s*\((\d{4} )?(Singaporean )?film\)$/i, ''),
    async fill(a) { for (const r of await wd(`?item wdt:P31/wdt:P279* wd:Q11424 . ?item wdt:P495 ${SG} .`)) a.add(r.name, r.aliases, { sig: 10 + r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-company', cat: 'Culture', prompt: 'Name a Singaporean company or brand.', rules: 'Any company or brand founded or based in Singapore, past or present (Singapore Airlines, DBS, Ya Kun, Charles & Keith, Tiger Beer, Grab).',
    variants: (n) => [n.replace(/\s+(Pte\.? Ltd\.?|Limited|Ltd\.?|Holdings|Group|Corporation|Company|Singapore|International|Inc\.?)$/i, ''), n.replace(/\s+\((company|brand)\)$/i, '')].filter((x) => x.length >= 2),
    rename: (n) => n.replace(/\s+\((company|brand|Singapore)\)$/i, ''),
    skip: (n) => /(school|college|polytechnic|university|library|ministry|board\b|council|authority|hospital|church|temple|mosque|institute|centre for|faculty|department|association|society|club$|federation|embassy|consulate|party|union$|mrt|station|stadium|museum|park$|reserve$|parliament)/i.test(n),
    async fill(a) {
      for (const r of await wd(`?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q4830453 wd:Q431289 wd:Q167037 wd:Q891723 wd:Q6881511 wd:Q783794 wd:Q507619 } { ?item wdt:P17 ${SG} } UNION { ?item wdt:P159 ?h . ?h wdt:P17 ${SG} } UNION { ?item wdt:P740 ?f . ?f wdt:P17 ${SG} } UNION { ?item wdt:P495 ${SG} } UNION { ?item wdt:P414 ?x . ?x rdfs:label "Singapore Exchange"@en }`)) a.add(r.name, r.aliases, { sig: 10 + r.links * 10, src: 'Wikidata' })
      for (const r of await wd(`?item wdt:P414 ?x . ?x rdfs:label "Singapore Exchange"@en .`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata (SGX)' })
    } },
  // ---- the new questions
  { id: 'sg-singlish', cat: 'Language', prompt: 'Name a Singlish word or phrase.', rules: 'Any word, phrase or particle of Singlish or Singapore English, from any of its languages (lah, shiok, kiasu, chope, sian, paiseh, alamak, catch no ball).',
    variants: (n) => [n.replace(/-/g, ' '), n.replace(/ /g, '')], skip: (n) => n.length > 40 || NOT_SAID.has(key(n)) || /(fuck|shit|cb|knn|chee ?b|ci ?bai|lan ?jiao|puki)/i.test(n),
    async fill(a) { const w = ext('wiktionary.json'); for (const t of [...(w.Singlish ?? []), ...(w.Singlish_slang ?? [])]) if (latin(t) && !/^(Appendix|Category|Thesaurus|Rhymes|Citations):/.test(t)) a.add(t, [], { sig: 10, src: 'Wiktionary' }) } },
  { id: 'sg-kopi-order', cat: 'Food', prompt: 'Name a kopitiam drink order.', rules: 'Any drink you can order at a Singapore kopitiam, in kopitiam words: kopi, teh, Milo, Horlicks, Ovaltine, cham, with O, C, kosong, siew dai, ga dai, gao, po, di lo, peng, pua sio, tarik, halia, in any order (kopi-o kosong peng, teh-c siew dai, Milo dinosaur, bandung).',
    async fill(a) { kopi(a) } },
  { id: 'sg-restaurant', cat: 'Food', prompt: 'Name a restaurant, café or eatery in Singapore.', rules: 'Any restaurant, café, bakery, dessert or drinks shop, fast-food outlet or stall with a name in Singapore, past or present (Jumbo Seafood, Song Fa Bak Kut Teh, Ya Kun, Din Tai Fung, Komala Vilas). A chain\'s name counts.',
    variants: (n) => [n.replace(/\s*\(.*\)$/, ''), n.replace(/\s+@\s+.*$/, ''), n.replace(/^The /, '')].filter((x) => x.length >= 3),
    skip: (n) => GENERIC.test(n) || /^(restaurant|cafe|café|canteen|food court|coffee shop|kiosk|stall|bakery|eatery|food|drinks|bar)$/i.test(n),
    async fill(a) {
      for (const o of osmNames(['amenity', 'shop'], restaurantTest)) a.add(o.name, [...o.aliases, ...(o.brand ? [o.brand] : [])], { sig: Math.min(o.n * 4, 80), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q11707', 'Q30022', 'Q274393'], ['restaurant chain', 'fast food restaurant chain', 'coffeehouse chain'])}`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-food-chain', cat: 'Food', prompt: 'Name a food or drink chain in Singapore.', rules: 'Any restaurant, café, bakery, bubble tea, dessert or fast-food chain with two or more outlets in Singapore, past or present, local or foreign (Ya Kun, Old Chang Kee, Toast Box, McDonald\'s, LiHO, Koufu).',
    variants: (n) => [n.replace(/\s*\(.*\)$/, ''), n.replace(/^The /, ''), n.replace(/'s$/, 's')].filter((x) => x.length >= 2),
    skip: (n) => GENERIC.test(n) || /^(restaurant|cafe|café|canteen|food court|coffee shop|kiosk|stall|bakery|eatery|food|drinks|bar|coffee|kopitiam stall|drinks stall|economic rice|chicken rice|fishball noodle|western food|mixed rice|yong tau foo|nasi padang|zi char|cai png|indian muslim food|muslim food|vegetarian|fruit juice|fruits|drink stall|beverage)$/i.test(n),
    async fill(a) {
      const brand = new Map()
      for (const p of ['amenity', 'shop']) for (const e of osm(p)) { const t = e.tags ?? {}; if (!restaurantTest(t)) continue; const b = clean(t.brand || t.name); if (!latin(b)) continue; const k = key(b); const o = brand.get(k) ?? { name: b, n: 0, branded: false }; o.n++; o.branded ||= !!t.brand; brand.set(k, o) }
      for (const o of brand.values()) if (o.n >= 3 || (o.branded && o.n >= 2)) a.add(o.name, [], { sig: Math.min(o.n * 2, 100), src: 'OpenStreetMap (' + o.n + ' outlets)' })
      for (const r of await wd(`?item wdt:P31/wdt:P279* ?k . ${K([], ['restaurant chain', 'fast food restaurant chain', 'coffeehouse chain', 'bubble tea shop chain', 'bakery chain'])} { ?item wdt:P17 ${SG} } UNION { ?item wdt:P159 ?h . ?h wdt:P17 ${SG} }`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 5, src: 'Wikidata' })
    } },
  { id: 'sg-bird', cat: 'Nature', prompt: 'Name a bird seen in Singapore.', rules: 'Any bird species recorded in Singapore, resident, migrant or vagrant, by its English or scientific name (Javan myna, collared kingfisher, Asian koel, oriental pied hornbill). A group name such as "kingfisher" counts as Common.',
    variants: (n) => [n.replace(/-/g, ' '), n.replace(/^(Common|Eurasian|Oriental|Asian) /, '')].filter((x) => x.split(' ').length >= 2 || x === n),
    async fill(a) { for (const s of ext('gbif-bird.json')) { const names = speciesNames(s); if (names.length) a.add(names[0], names.slice(1), { sig: Math.min(Math.log10(s.n + 1) * 15, 80), src: 'GBIF' }) } } },
  { id: 'sg-animal', cat: 'Nature', prompt: 'Name a wild animal found in Singapore.', rules: 'Any animal species recorded in the wild in Singapore, on land, in fresh water or in its seas, by its English or scientific name: mammals, birds, reptiles, frogs, fish, insects, spiders, crabs, corals and more (otter, monitor lizard, long-tailed macaque, colugo, horseshoe crab). Group names count as Common.',
    variants: (n) => [n.replace(/-/g, ' ')],
    async fill(a) { for (const g of ['gbif-animal.json']) for (const s of ext(g)) { const names = speciesNames(s); if (names.length) a.add(names[0], names.slice(1), { sig: Math.min(Math.log10(s.n + 1) * 15, 80), src: 'GBIF' }) } } },
  { id: 'sg-plant', cat: 'Nature', prompt: 'Name a plant or tree that grows in Singapore.', rules: 'Any plant species recorded growing in Singapore, wild or planted, by its English, Malay or scientific name: trees, flowers, ferns, palms, herbs, fruit and vegetables (rain tree, tembusu, angsana, Vanda Miss Joaquim, pandan).',
    variants: (n) => [n.replace(/-/g, ' ')],
    async fill(a) { for (const s of ext('gbif-plant.json')) { const names = speciesNames(s); if (names.length) a.add(names[0], names.slice(1), { sig: Math.min(Math.log10(s.n + 1) * 15, 80), src: 'GBIF' }) }; for (const r of gov('d_644ff187')) { const m = /Common Name\s*:\s*([^.]+)/.exec(r.DESCRIPTION ?? ''); a.add(r.NAME.split(' ').slice(0, 2).join(' '), m ? [m[1].trim()] : [], { sig: 30, src: 'Heritage Trees' }) } } },
  { id: 'sg-constituency', cat: 'Places', prompt: 'Name an electoral constituency of Singapore.', rules: 'Any constituency that has elected a member to Singapore\'s Parliament or Legislative Assembly, from 1948 to today, GRC or SMC (Aljunied GRC, Hougang, Potong Pasir, Anson, Cheng San). "GRC" and "SMC" may be left out.',
    rename: (n) => n.replace(/\s+(Group Representation|Single Member) Constituency$/i, (m) => /group/i.test(m) ? ' GRC' : ' SMC').replace(/\s+constituency$/i, '').replace(/\s*\(.*constituency\)$/i, ''),
    variants: (n) => [n.replace(/\s+(GRC|SMC)$/, ''), n.replace(/\s+(GRC|SMC)$/, '') + ' GRC', n.replace(/\s+(GRC|SMC)$/, '') + ' SMC', n.replace(/-/g, ' ')],
    async fill(a) {
      for (const id of ['d_7fb48bf0', 'd_305b03ed', 'd_1dea8502', 'd_6077aa5a', 'd_7ddf956d']) for (const r of gov(id)) a.add(titleCase(r.ED_DESC ?? r.Name), [], { sig: 40, src: 'Elections Department' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q192611 .`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-agency', cat: 'Culture', skip: (n) => /(embassy|consulate|high commission|chamber of commerce|province|diocese|church|association|society|federation|union|club|foundation|town council|trade office|representative office|of [A-Z][a-z]+ in [A-Z])/i.test(n), prompt: 'Name a Singapore government ministry, agency or statutory board.', rules: 'Any ministry, organ of state, government agency or statutory board of Singapore, past or present, by its name or its letters (HDB, CPF Board, LTA, NEA, IRAS, MOE).',
    variants: (n) => [n.replace(/\s*\(Singapore\)$/i, ''), n.replace(/ of Singapore$/i, ''), n.replace(/^Singapore /, ''), n.replace(/&/g, 'and')].filter((x) => x.length >= 2),
    async fill(a) { for (const r of await wd(`?item wdt:P31/wdt:P279* ?k . ${K(['Q327333', 'Q192350', 'Q2659904'], ['statutory board', 'statutory board of Singapore', 'organ of state', 'government ministry'])} { ?item wdt:P17 ${SG} } UNION { ?item wdt:P1001 ${SG} }`)) { const short = r.aliases.filter((x) => /^[A-Z*&]{2,8}$/.test(x)); a.add(r.name, [...r.aliases, ...short], { sig: 10 + r.links * 10, src: 'Wikidata' }) } } },
  { id: 'sg-media', cat: 'Culture', skip: (n) => /(journal|letters$|review$|proceedings|transactions|bulletin|annals|quarterly|research|studies|science|engineering|mathematic|physic|chemi|medic|nursing|law report|working paper)/i.test(n), prompt: 'Name a Singapore newspaper, magazine, radio station or TV channel.', rules: 'Any newspaper, magazine, news site, radio station or TV channel from Singapore, past or present (The Straits Times, Lianhe Zaobao, Berita Harian, CNA, Mothership, Channel 8, 987FM).',
    variants: (n) => [n.replace(/^The /, ''), n.replace(/\s*\((newspaper|magazine|radio station|TV channel|Singapore)\)$/i, ''), n.replace(/ ?FM$/i, ''), n.replace(/(\d)\.(\d)/, '$1$2')].filter((x) => x.length >= 2),
    rename: (n) => n.replace(/\s*\((newspaper|magazine|radio station|TV channel|Singapore|Singaporean newspaper)\)$/i, ''),
    async fill(a) { for (const r of await wd(`?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q11032 wd:Q41298 wd:Q14350 wd:Q2001305 wd:Q1110794 wd:Q1153191 wd:Q35127 } { ?item wdt:P17 ${SG} } UNION { ?item wdt:P495 ${SG} } FILTER NOT EXISTS { ?item wdt:P31/wdt:P279* ?j . VALUES ?j { wd:Q5633421 wd:Q737498 wd:Q1143604 } }`)) a.add(r.name, r.aliases, { sig: 10 + r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-building', cat: 'Places', prompt: 'Name a building or skyscraper in Singapore.', rules: 'Any named building, tower, skyscraper or complex in Singapore, past or present, that is not just a block number (Guoco Tower, UOB Plaza, Golden Mile Complex, The Pinnacle@Duxton, Capital Tower).',
    variants: (n) => [...AT(n), n.replace(/^The /, '')].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n) || NUMERIC.test(n) || /(^blk|^block|^tower [a-z0-9]$|^\d|lecture theatre|^lt\d|seminar room|classroom|toilet|substation|pump house|guard ?house|bin centre|pavilion|shelter|bus stop|hall \d|^residence \d|^house$|^building$|^warehouse$|^factory$|^office$|zone \d)/i.test(n),
    async fill(a) {
      for (const o of osmNames(['building', 'man_made'], (t) => ((t.building && !/^(house|hut|shed|roof|garage|garages|carport|toilets|service|construction)$/.test(t.building)) || t.man_made === 'tower') && /\b(building|tower|towers|centre|center|complex|house|plaza|point|hub|court|mansion|hall|place|square|exchange|chambers|residences?|lodge|villa|station|terminal|mall|city|gateway|one|quay|wharf|warehouse|godown|arcade|galleria|annexe|annex|block|wing|pavilion|cathedral|chapel|library|museum|theatre|stadium|arena|dome|pagoda|fort|barracks|lighthouse|market|camp|campus|park|centrepoint|industrial|factory|building)\b/i.test(t.name ?? ''))) a.add(o.name, [...o.aliases], { sig: Math.min(o.n, 5), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q41176 wd:Q11303 wd:Q18142 }`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-bridge', cat: 'Transport', prompt: 'Name a bridge, flyover or viaduct in Singapore.', rules: 'Any named bridge, flyover, viaduct, underpass or causeway in Singapore, past or present (Helix Bridge, Cavenagh Bridge, Henderson Waves, Benjamin Sheares Bridge, the Causeway).',
    variants: (n) => [n.replace(/^The /, ''), n.replace(/ Bridge$/, '')].filter((x) => x.length >= 5),
    skip: (n) => GENERIC.test(n) || !/(bridge|flyover|viaduct|underpass|causeway|link|waves|arch|crossing|walk|interchange)/i.test(n),
    async fill(a) {
      for (const r of gov('d_97268dd7')) a.add(titleCase(r.STRUCTURE_NAME), [], { sig: 20, src: 'LTA' })
      for (const o of osmNames(['bridge', 'man_made', 'highway'], (t) => t.man_made === 'bridge' || (t.bridge && t.bridge !== 'no' && /(bridge|flyover|viaduct|causeway|waves|arch)/i.test(t['bridge:name'] ?? t.name ?? '')))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const p of ['bridge', 'highway']) for (const e of osm(p)) if (e.tags?.['bridge:name'] && latin(e.tags['bridge:name'])) a.add(e.tags['bridge:name'], [], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q12280'], ['viaduct', 'flyover', 'underpass', 'causeway', 'footbridge'])}`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-hospital-clinic', cat: 'Places', prompt: 'Name a hospital, polyclinic or clinic in Singapore.', rules: 'Any hospital, community hospital, hospice, polyclinic, specialist centre or named clinic in Singapore, past or present (SGH, Tan Tock Seng, KK Hospital, Mount Elizabeth, Ang Mo Kio Polyclinic). A clinic chain\'s name counts.',
    variants: (n) => [n.replace(/\s*\(.*\)$/, ''), n.replace(/\s+(Pte\.? Ltd\.?|Clinic|Medical Clinic|Medical Centre)$/i, ''), ...SAINT(n)].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n) || /^(clinic|hospital|pharmacy|dental|gp|doctor)$/i.test(n),
    async fill(a) {
      for (const r of gov('d_548c33ea')) if (r.HCI_NAME) a.add(titleCase(r.HCI_NAME), [], { sig: 10, src: 'CHAS clinics' })
      for (const o of osmNames(['amenity', 'healthcare'], (t) => /^(hospital|clinic|doctors|dentist)$/.test(t.amenity ?? '') || /^(hospital|clinic|doctor|dentist|centre)$/.test(t.healthcare ?? ''))) a.add(o.name, [...o.aliases], { sig: Math.min(o.n * 2, 30), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q16917', 'Q1774898'], ['polyclinic', 'hospice', 'community hospital', 'medical centre'])}`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-preschool', cat: 'Places', prompt: 'Name a preschool, kindergarten or childcare centre in Singapore.', rules: 'Any preschool, kindergarten or childcare centre in Singapore, by its name or its chain\'s name (PCF Sparkletots, My First Skool, MindChamps, Little Footprints, MOE Kindergarten).',
    rename: (n) => titleCase(n).replace(/\s*\((KN|CC|IC|EYC|KN\/CC)\)\s*$/i, '').replace(/\s+(Pte\.?\s*Ltd\.?|Private Limited|Limited|LLP|Co\.?)$/i, '').replace(/\s*[@(].*$/, '').replace(/\s+(Blk|Block)\s+\w+.*$/i, '').trim() || null,
    variants: (n) => [n.replace(/\s+(Pre-?school|Preschool|Kindergarten|Child ?care( Centre)?|Childcare Centre|Learning Centre|Schoolhouse|Education Centre)$/i, '')].filter((x) => x.length >= 4),
    skip: (n) => GENERIC.test(n),
    async fill(a) {
      const count = new Map()
      for (const [id, f] of [['d_61eefab9', 'CENTRE_NAME'], ['d_7fe9a72b', 'NAME'], ['d_5d668e3f', 'NAME']]) for (const r of gov(id)) { const n = a.q.rename(r[f] ?? ''); if (n) count.set(key(n), (count.get(key(n)) ?? 0) + 1) }
      for (const [id, f] of [['d_61eefab9', 'CENTRE_NAME'], ['d_7fe9a72b', 'NAME'], ['d_5d668e3f', 'NAME']]) for (const r of gov(id)) { const n = a.q.rename(r[f] ?? ''); if (n) a.add(n, [], { sig: Math.min((count.get(key(n)) ?? 1) * 3, 90), src: 'ECDA / MOE' }) }
      for (const o of osmNames(['amenity'], (t) => /^(kindergarten|childcare)$/.test(t.amenity))) a.add(o.name, [...o.aliases], { sig: 5, src: 'OpenStreetMap' })
    } },
  { id: 'sg-writer-artist', cat: 'People', prompt: 'Name a Singaporean writer, poet or artist.', rules: 'Any Singaporean novelist, poet, playwright, comics artist, painter, sculptor, photographer or other artist, past or present, writing or working in any language (Catherine Lim, Edwin Thumboo, Alfian Sa\'at, Georgette Chen, Liu Kang, Sonny Liew).',
    skip: (n) => NOT_PERSON.test(n), variants: personForms,
    async fill(a) { for (const r of await wd(`?item wdt:P31 wd:Q5 . { ?item wdt:P27 ${SG} } UNION { ?item wdt:P19 ?b . ?b wdt:P17 ${SG} } ?item wdt:P106 ?o . { ?o wdt:P279* wd:Q36180 } UNION { ?o wdt:P279* wd:Q483501 } UNION { VALUES ?o { wd:Q33231 wd:Q1028181 wd:Q1281618 wd:Q715301 wd:Q644687 } }`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-musician-band', cat: 'Culture', prompt: 'Name a Singaporean band, musician or composer.', rules: 'Any Singaporean band, singer, rapper, DJ, instrumentalist, composer or orchestra, past or present, in any language (The Sam Willows, Dick Lee, JJ Lin, Gentle Bones, Zubir Said, Singapore Symphony Orchestra).',
    variants: (n) => [...personForms(n), n.replace(/^The /, ''), n.replace(/\s*\((band|musician|singer)\)$/i, '')],
    rename: (n) => n.replace(/\s*\((band|Singaporean band|musician|singer)\)$/i, ''),
    async fill(a) {
      for (const r of await wd(`{ ?item wdt:P31 wd:Q5 . { ?item wdt:P27 ${SG} } UNION { ?item wdt:P19 ?b . ?b wdt:P17 ${SG} } ?item wdt:P106 ?o . { ?o wdt:P279* wd:Q639669 } UNION { ?o wdt:P279* wd:Q177220 } UNION { ?o wdt:P279* wd:Q36834 } } UNION { ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q215380 wd:Q42998 } { ?item wdt:P495 ${SG} } UNION { ?item wdt:P740 ?l . ?l wdt:P17 ${SG} } UNION { ?item wdt:P17 ${SG} } }`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-river', cat: 'Nature', prompt: 'Name a river, canal or reservoir in Singapore.', rules: 'Any river, sungei, stream, canal, reservoir or lake of Singapore, past or present (Singapore River, Kallang River, Sungei Buloh, Stamford Canal, MacRitchie Reservoir).',
    variants: (n) => { const m = /^Sungei (.+)$/.exec(n); return [n.replace(/^Sungei /, 'Sungai '), ...(m ? [m[1] + ' River'] : []), n.replace(/ Reservoir$/, '')].filter((x) => x.length >= 5) },
    skip: (n) => GENERIC.test(n) || /^(selat|terusan)\b|\b(fairway|channel|strait|anchorage|roads)$|\b(drain|culvert|outlet|inlet|sump|pond|swimming|pool|fountain|court|wall|feature|cascade)$/i.test(n),
    async fill(a) {
      for (const g of geonames(['STM', 'STMI', 'CRKT', 'CNL', 'RSV', 'LK', 'LKS', 'STMM', 'STMS', 'ESTY'])) a.add(g.name, g.aliases, { sig: 20, src: 'GeoNames' })
      for (const o of osmNames(['waterway', 'natural', 'water', 'landuse'], (t) => /^(river|stream|canal|drain|ditch)$/.test(t.waterway ?? '') && /(sungei|sungai|river|canal|stream|creek|waterway|channel)/i.test(t.name ?? '') || /^(reservoir|lake|river|canal|basin|lagoon)$/.test(t.water ?? '') || t.landuse === 'reservoir')) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q4022 wd:Q12284 wd:Q131681 wd:Q23397 wd:Q47521 }`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-footballer', cat: 'People', prompt: 'Name a Singaporean footballer.', rules: 'Any footballer who is Singaporean or has played for Singapore, past or present, men or women (Fandi Ahmad, Ikhsan Fandi, Hariss Harun, Aleksandar Đurić, V. Sundramoorthy).',
    skip: (n) => NOT_PERSON.test(n), variants: personForms,
    async fill(a) { for (const r of await wd(`?item wdt:P106 wd:Q937857 . { ?item wdt:P27 ${SG} } UNION { ?item wdt:P1532 ${SG} } UNION { ?item wdt:P54 ?t . VALUES ?tl { "Singapore national football team"@en "Singapore national under-23 football team"@en "Singapore women's national football team"@en } ?t rdfs:label ?tl }`)) a.add(r.name, r.aliases, { sig: r.links * 10, src: 'Wikidata' }) } },
  { id: 'sg-primary-school', cat: 'Places', prompt: 'Name a primary school in Singapore.', rules: 'Any primary school in Singapore, current, merged or closed (Nanyang Primary, Rosyth School, Tao Nan, Henry Park, Ai Tong). "Pri" for Primary counts.',
    variants: schoolForms, skip: (n) => GENERIC.test(n) || !isSchoolName(n) || /(secondary|junior college|polytechnic|university|\bITE\b|international|high school$)/i.test(n) && !/primary/i.test(n),
    async fill(a) {
      for (const r of gov('d_688b934f')) if (/PRIMARY|MIXED/.test(r.mainlevel_code ?? '') && !/SECONDARY \(S1-S5\)/.test(r.mainlevel_code)) a.add(titleCase(r.school_name), [], { sig: 40, src: 'MOE' })
      for (const o of osmNames(['amenity'], (t) => t.amenity === 'school' && /primary/i.test(t.name ?? ''))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q9842 .`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-secondary-school', cat: 'Places', prompt: 'Name a secondary school in Singapore.', rules: 'Any secondary school in Singapore, current, merged or closed, including the independent and specialised schools (Raffles Institution, Dunman High, Victoria School, Cedar Girls\', Maris Stella High). "Sec" for Secondary counts.',
    variants: schoolForms, skip: (n) => GENERIC.test(n) || !isSchoolName(n) || /(primary|junior college|polytechnic|university|\bITE\b)/i.test(n) && !/secondary|institution|high/i.test(n),
    async fill(a) {
      for (const r of gov('d_688b934f')) if (/SECONDARY|MIXED/.test(r.mainlevel_code ?? '') && !/JUNIOR COLLEGE|CENTRALISED/.test(r.mainlevel_code)) a.add(titleCase(r.school_name), [], { sig: 40, src: 'MOE' })
      for (const o of osmNames(['amenity'], (t) => t.amenity === 'school' && /secondary|high school|institution/i.test(t.name ?? ''))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* wd:Q159334 .`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-bar', cat: 'Food', prompt: 'Name a bar, pub or club in Singapore.', rules: 'Any bar, pub, brewery, cocktail bar or nightclub in Singapore, past or present (Long Bar, Zouk, Atlas, Jigger & Pony, Harry\'s, Brewerkz).',
    variants: (n) => [n.replace(/^The /, ''), n.replace(/\s*\(.*\)$/, '')].filter((x) => x.length >= 3),
    skip: (n) => GENERIC.test(n) || /^(bar|pub|lounge|club|ktv|karaoke)$/i.test(n),
    async fill(a) {
      for (const o of osmNames(['amenity'], (t) => /^(bar|pub|nightclub|biergarten)$/.test(t.amenity))) a.add(o.name, [...o.aliases], { sig: Math.min(o.n * 3, 30), src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q187456', 'Q212198', 'Q131734'], ['nightclub', 'cocktail bar', 'brewpub'])}`)) a.add(r.name, r.aliases, { sig: 20 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-ns-slang', cat: 'Language', prompt: 'Name an NS word, rank or army slang.', rules: 'Any word, phrase, rank, short form or camp name of Singapore\'s National Service and its army slang (encik, tekan, chao keng, book out, ORD, IPPT, Tekong, 3SG).',
    variants: (n) => [n.replace(/-/g, ' '), n.replace(/ /g, '')] },
  { id: 'sg-acronym', cat: 'Language', prompt: 'Name a Singapore acronym.', rules: 'Any set of letters Singaporeans use for something Singaporean: agencies, schools, expressways, MRT lines, schemes, exams, parties, hospitals, places (HDB, CPF, ERP, COE, BTO, PSLE, PIE, AMK). The full name also counts.',
    variants: (n) => [n.replace(/[.\s-]/g, '')] },
  { id: 'sg-museum', cat: 'Culture', prompt: 'Name a museum or gallery in Singapore.', rules: 'Any museum, heritage centre or art gallery in Singapore, past or present (National Museum, ArtScience Museum, Peranakan Museum, Red Dot Design Museum, Singapore Art Museum).',
    variants: (n) => [n.replace(/\s+Singapore$/, ''), n.replace(/^Singapore /, ''), n.replace(/ of Singapore$/, '')].filter((x) => x.length >= 6),
    skip: (n) => GENERIC.test(n) || !/(museum|gallery|galleries|heritage|centre|center|archive|memorial|battlebox|art|exhibit|house|space|studio|institute|museo|collection)/i.test(n),
    async fill(a) {
      for (const o of osmNames(['tourism', 'amenity'], (t) => /^(museum|gallery)$/.test(t.tourism ?? '') || t.amenity === 'arts_centre')) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . VALUES ?k { wd:Q33506 wd:Q1007870 wd:Q207694 }`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-sports-venue', cat: 'Places', prompt: 'Name a stadium or sports venue in Singapore.', rules: 'Any stadium, sports centre, swimming complex, sports hall, golf course, racecourse or club with sports grounds in Singapore, past or present (National Stadium, Jalan Besar Stadium, OCBC Aquatic Centre, Toa Payoh Swimming Complex, Sentosa Golf Club).',
    variants: (n) => [n.replace(/\s+(Stadium|Swimming Complex|Sports Centre|Sports Hall)$/i, (m) => m), n.replace(/^The /, '')],
    skip: (n) => GENERIC.test(n) || /^(swimming pool|pool|basketball court|tennis court|badminton court|futsal court|football field|soccer field|field|court|gym|fitness corner|jogging track|running track|playing field|multi[- ]purpose court|sepak takraw court|wading pool|children's pool|lap pool|jacuzzi)$/i.test(n) || !/(stadium|complex|centre|center|club|arena|hall|course|hub|field|ground|range|circuit|rink|racecourse|turf|pool|velodrome|aquatic|sports|park|bowl|links)/i.test(n),
    async fill(a) {
      for (const r of gov('d_9b87bab5')) a.add(r.VENUE, [], { sig: 30, src: 'Sport Singapore' })
      for (const o of osmNames(['leisure'], (t) => /^(stadium|sports_centre|golf_course|ice_rink|sports_hall|track|swimming_area|water_park)$/.test(t.leisure) || (t.leisure === 'swimming_pool' && /complex|club|aquatic/i.test(t.name ?? '')))) a.add(o.name, [...o.aliases], { sig: 10, src: 'OpenStreetMap' })
      for (const r of await wd(`?item wdt:P17 ${SG} . ?item wdt:P31/wdt:P279* ?k . ${K(['Q483110', 'Q1076486', 'Q1048525', 'Q1154710'], ['racecourse', 'swimming complex', 'sports centre', 'country club'])}`)) a.add(r.name, r.aliases, { sig: 30 + r.links * 10, src: 'Wikidata' })
    } },
  { id: 'sg-surname', cat: 'People', prompt: 'Name a common surname in Singapore.', cuts: [10, 25, 55, 100, 150],
    rules: 'Any surname carried by Singaporeans: Chinese surnames as Singaporeans spell them (Tan, Lim, Ng, Goh, Chua) or in Hanyu Pinyin (Chen, Huang, Zhang), and Indian and Eurasian surnames (Singh, Nair, Pillai, de Souza, Pereira). Rarity follows the census: Tan and Lim are the most common.',
    async fill(a) { for (const s of ext('sg-surnames.json')) a.add(s.name, s.aliases ?? [], { sig: s.sig, src: s.src }) } },
  { id: 'sg-changi-destination', cat: 'Transport', prompt: 'Name a city you can fly to directly from Changi Airport.', cuts: [10, 25, 50, 85, 125],
    rules: 'Any city with a scheduled passenger flight from Singapore Changi Airport (December 2026): Kuala Lumpur, Bangkok, Tokyo, London, Bali. The name of its airport counts too (Narita, Heathrow, Suvarnabhumi).',
    async fill(a) {
      // cities with no population on Wikidata (islands, or a city filed under another name): an approximate population, used only to order ties
      const POP = { Penang: 1.7e6, Cebu: 9.6e5, Iloilo: 4.6e5, Kaohsiung: 2.7e6, Davao: 1.8e6, 'Şymkent': 1.1e6, Langkawi: 1e5, 'Koh Samui': 7e4, Lombok: 3.7e6, 'Phu Quoc': 1.8e5, 'Labuan Bajo': 1.5e4, 'Tanjung Pandan': 1e5 }
      // how readily a player thinks of the city: the average of two rankings, how well known the city is (how many Wikipedias have the
      // place its airport serves) and how many airlines fly there; population breaks ties. Hand figures: airports with no "place served"
      // on Wikidata, and Denpasar, which players know as Bali
      // and airports whose "place served" is the country, a bigger neighbour or a suburb (Newark -> New York, Bahrain and Bandar Seri Begawan ->
      // the country, Manila and Chennai -> the suburb the airport is in): about how many Wikipedias have the city itself
      const FAME = { 'Phnom Penh': 200, Taipei: 250, Ulaanbaatar: 200, Yogyakarta: 120, 'Siem Reap': 100, Denpasar: 200, Newark: 120, Bahrain: 150, 'Bandar Seri Begawan': 150, Clark: 40, Paro: 60, Manila: 270, Chennai: 220, Sibu: 50, 'Labuan Bajo': 40, 'Tanjung Pandan': 30 }
      const cs = ext('changi.json').map((c) => ({ ...c, fame: FAME[c.name] ?? c.fame }))
      const rank = (by) => { const s = [...cs].sort((x, y) => by(y) - by(x)); const r = new Map(); s.forEach((c, k) => { const first = s.findIndex((d) => by(d) === by(c)); r.set(c.name, first) }); return r }
      const rf = rank((c) => c.fame), ra = rank((c) => c.sig)
      for (const c of cs) a.add(c.name, c.aliases ?? [], { sig: (1000 - (rf.get(c.name) + ra.get(c.name)) / 2) * 1e9 + (c.pop || POP[c.name] || 0), src: 'Wikipedia (Changi destinations)' })
    } },
  { id: 'sg-cca', cat: 'School', prompt: 'Name a CCA offered in Singapore schools.', cuts: [10, 25, 50, 80, 115],
    rules: "Any co-curricular activity in MOE's register for primary schools, secondary schools and junior colleges: Choir, Scouts, NPCC, Wushu, Concert Band, Floorball, Guzheng Ensemble. The names schools use for them count too (Art Club, Green Club, Prefects, Symphonic Band). Rarity is how many schools offer it.",
    async fill(a) { for (const c of ext('sg-cca.json')) a.add(c.name, c.aliases ?? [], { sig: c.sig, src: "MOE's CCA register (data.gov.sg)" }) } },
  { id: 'sg-poly-course', cat: 'School', prompt: 'Name a diploma course at a Singapore polytechnic.', cuts: [10, 25, 50, 80, 110],
    rules: "Any full-time diploma or common entry programme of Nanyang, Ngee Ann, Republic, Singapore or Temasek Polytechnic for the 2027 intake (MOE's JAE course list): Nursing, Information Technology, Mass Communication, Biomedical Science, Accountancy. \"Diploma in\" is not needed. Rarity is about how many students are studying it.",
    async fill(a) { for (const c of ext('sg-poly.json')) a.add(c.name, c.aliases ?? [], { sig: c.sig, src: "MOE's 2027 JAE course list; polytechnic enrolment (data.gov.sg)" }) } },
  { id: 'sg-ndp-song', cat: 'Music', prompt: 'Name a National Day or patriotic song of Singapore.', cuts: [6, 15, 28, 42, 54],
    rules: 'Any National Day Parade theme song (1984 to 2026), the national anthem, and the national, community and patriotic songs Singaporeans sing: Home, Count On Me Singapore, Majulah Singapura, Di Tanjong Katong, Munnaeru Vaalibaa. Mandarin songs count by their Hanyu Pinyin or English title. Rarity is how often the song is played on YouTube.',
    async fill(a) { for (const c of ext('sg-ndp-song.json')) a.add(c.name, c.aliases ?? [], { sig: c.sig + 1, src: 'Wikipedia, Infopedia, BiblioAsia; YouTube plays' }) } },
  { id: 'sg-singer', cat: 'People', cuts: [10, 30, 65, 120, 190], prompt: 'Name a Singaporean singer.', skip: (n) => NOT_PERSON.test(n), variants: personForms,
    rules: 'Any Singaporean singer or rapper, past or present, in any language: Mandopop, English, Malay, Tamil, getai and Hokkien singers, Singapore Idol singers and Mediacorp artistes who sing (JJ Lin, Stefanie Sun, Kit Chan, Taufik Batisah, Dick Lee, Ramlee). A band counts only by the names of its singers. Rarity mixes how often their Wikipedia pages are read with how Singaporean their fame is (Star Awards nominations, Singapore categories).',
    async fill(a) { for (const c of ext('sg-singer.json')) a.add(c.name, c.aliases, { sig: c.sig + 1, src: 'Wikipedia and Wikidata (Singaporean singers); page views' }) } },
  { id: 'sg-actor', cat: 'People', cuts: [10, 30, 65, 120, 190], prompt: 'Name a Singaporean actor.', skip: (n) => NOT_PERSON.test(n), variants: personForms,
    rules: 'Any Singaporean actor (a man), past or present, on television, film or stage, in any language: Mediacorp, Suria and Vasantham actors and Star Awards nominees (Chen Hanwei, Gurmit Singh, Pierre Png, Christopher Lee, Mark Lee, Desmond Tan). Rarity mixes how often their Wikipedia pages are read with how Singaporean their fame is (Star Awards nominations, Singapore categories).',
    async fill(a) { for (const c of ext('sg-actor.json')) a.add(c.name, c.aliases, { sig: c.sig + 1, src: 'Wikipedia, Wikidata and the Star Awards; page views' }) } },
  { id: 'sg-actress', cat: 'People', cuts: [10, 30, 65, 120, 190], prompt: 'Name a Singaporean actress.', skip: (n) => NOT_PERSON.test(n), variants: personForms,
    rules: 'Any Singaporean actress, past or present, on television, film or stage, in any language: Mediacorp, Suria and Vasantham actresses and Star Awards nominees (Zoe Tay, Fann Wong, Jeanette Aw, Rebecca Lim, Joanne Peh, Huang Biren). Rarity mixes how often their Wikipedia pages are read with how Singaporean their fame is (Star Awards nominations, Singapore categories).',
    async fill(a) { for (const c of ext('sg-actress.json')) a.add(c.name, c.aliases, { sig: c.sig + 1, src: 'Wikipedia, Wikidata and the Star Awards; page views' }) } },
  { id: 'sg-youtuber', cat: 'People', prompt: 'Name a Singaporean YouTuber.', cuts: [8, 20, 40, 70, 115],
    rules: 'Any Singaporean or Singapore-based person, duo or group known for their own YouTube channel, including sketch-comedy and entertainment channels (Night Owl Cinematics, Wah!Banana, JianHao Tan, Naomi Neo, Xiaxue, Ghib Ojisan). News outlets and broadcasters (CNA, Mothership) do not count, nor do singers and actors who merely have a channel. Rarity mixes subscribers with how widely Singapore sources know them.',
    async fill(a) { for (const c of ext('sg-youtuber.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'wiki.sg, Wikipedia, creator rankings; YouTube subscribers' }) } },
  { id: 'sg-festival', cat: 'Festivals', prompt: 'Name a festival or holiday celebrated in Singapore.', cuts: [10, 25, 40, 55, 66],
    rules: 'The public holidays, the religious and cultural festivals of Singapore’s communities (Mid-Autumn, Thaipusam, Hungry Ghost, Pongal, Ramadan), the national and school days (Racial Harmony Day, Total Defence Day, Children’s Day) and the big yearly public festivals (Chingay, River Hongbao). Valentine’s Day, Black Friday and other countries’ holidays do not count. Rarity is set by hand: public holidays first.',
    async fill(a) { for (const c of ext('sg-festival.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'Ministry of Manpower holidays, Infopedia, Wikipedia' }) } },
  { id: 'sg-childhood-game', cat: 'Childhood', prompt: 'Name a traditional game Singaporean children played.', cuts: [8, 16, 24, 32, 40],
    rules: 'The kampong, playground, street and table games of Singapore childhoods (five stones, chapteh, zero point, hopscotch, kuti-kuti, marbles, police and thief, congkak, Saidina, pepsi cola 1 2 3). Video games and modern toys do not count. Rarity is set by hand: the games almost everyone names first.',
    async fill(a) { for (const c of ext('sg-childhood-game.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'National Museum, Roots.sg, Infopedia, Little Day Out, HealthHub' }) } },
  // ---- 9 Dec 2026, the owner's four ideas
  { id: 'sg-parttime', cat: 'Work', prompt: 'Name a part-time job Singapore students do.', cuts: [8, 20, 35, 55, 75],
    rules: 'Any part-time, holiday or gig job Singapore teenagers and students commonly take up (F&B crew, banquet server, warehouse packer, promoter, tuition, stocktake, event crew, usher). The short forms count: banquet, warehouse, packing. Full-time careers do not count. Rarity is set by hand: the jobs most students have done first.',
    variants: (n) => [n.replace(/^part[- ]?time /i, '')],
    async fill(a) { for (const c of ext('sg-parttime.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'TheSmartLocal, Dollars and Sense, MoneySmart, SmileTutor, Indeed, SgPartTimeAgency' }) } },
  { id: 'sg-camp', cat: 'National Service', prompt: 'Name an army camp or SAF base.', cuts: [6, 16, 30, 48, 64],
    rules: 'Any camp, base or barracks of the Singapore Armed Forces, past or present (Army, Navy, Air Force), and the Home Team camps where national servicemen serve (Pulau Tekong, Pasir Laba Camp, SAFTI, Nee Soon Camp, Tengah Air Base, Changi Naval Base, Home Team Academy). The name without "Camp" counts (Pasir Laba), and so do the schools NSmen call a camp by (BMTC, SISPEC, OCS). Rarity is set by hand: the camps most NSmen pass through first, closed and small ones last.',
    variants: (n) => (/(Air|Naval) ?Base$/i.test(n) ? [] : [n.replace(/\s+(Camp|Base|Barracks)$/i, '')]).filter((x) => x.length >= 4), // "Changi Air Base" stays whole
    async fill(a) { for (const c of ext('sg-camp.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'Wikipedia (List of Singapore Armed Forces bases, today and 2017), OpenStreetMap' }) } },
  { id: 'sg-mp', cat: 'People', prompt: 'Name a Singapore Member of Parliament, past or present.', cuts: [12, 40, 100, 220, 400], skip: (n) => NOT_PERSON.test(n), variants: personForms,
    rules: 'Anyone who has sat in Singapore’s Parliament, from the 1st (1965) to the 15th (2025): elected MPs, Non-constituency MPs and Nominated MPs (Lee Kuan Yew, Lawrence Wong, Pritam Singh, Tan Chuan-Jin, Sylvia Lim, Jamus Lim). Candidates who were never elected do not count. Rarity is Wikipedia readers (English and Chinese) over the last 60 days.',
    async fill(a) { for (const c of ext('sg-mp.json')) a.add(c.name, c.aliases, { sig: c.sig + 1, src: 'Wikipedia (the member lists of every Parliament, Nominated MPs); page views' }) } },
  { id: 'sg-travel', cat: 'Travel', prompt: 'Name a typical holiday destination for Singaporeans.', cuts: [12, 32, 65, 115, 175],
    rules: 'Any country, city, region, island or resort Singaporeans commonly go to on holiday, near or far, by plane, car, coach or ferry (Johor Bahru, Bangkok, Japan, Bali, Batam, Genting Highlands, Hokkaido, Perth, Switzerland). Countries Singaporeans rarely visit for a holiday do not count. Rarity is set by hand from how many Singapore residents go there.',
    async fill(a) { for (const c of ext('sg-travel.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'Visitor counts from Singapore (Malaysia, Indonesia, JNTO, Thailand, Korea, Taiwan, Hong Kong, Australia), YouTrip, Visa, Booking.com, Time Out, Changi routes' }) } },
  { id: 'sg-scheme', cat: 'Government', prompt: 'Name a Singapore government scheme, grant or payout.', cuts: [12, 30, 55, 90, 125],
    rules: 'Any scheme, grant, subsidy, voucher, payout, account or tax relief of the Singapore government, past or present (CDC Vouchers, GST Voucher, Baby Bonus, SkillsFuture Credit, MediSave, Pioneer Generation Package, Enhanced CPF Housing Grant, Workfare, Lease Buyback Scheme). The short names count (PG Package, EHG). Rarity is set by hand: the ones every household has heard of first, business grants and tax reliefs last.',
    async fill(a) { for (const c of ext('sg-scheme.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'SupportGoWhere, HDB, CPF Board, IRAS, Budget statements' }) } },
  { id: 'sg-campaign', cat: 'History', prompt: 'Name a Singapore national campaign or slogan.', cuts: [8, 18, 30, 42, 52],
    rules: 'Any national campaign, movement or its slogan or mascot, past or present (Speak Mandarin Campaign, Stop at Two, National Courtesy Campaign and Singa the Lion, Keep Singapore Clean, Productivity Movement and Teamy the Bee, Total Defence, SGSecure, Mozzie Wipeout). Rarity is set by hand: the ones every Singaporean remembers first.',
    async fill(a) { for (const c of ext('sg-campaign.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'NLB Infopedia, government campaign pages' }) } },
  { id: 'sg-subject', cat: 'Education', prompt: 'Name a subject taught in Singapore schools.', cuts: [10, 24, 42, 62, 80],
    rules: 'Any subject on a Singapore timetable or exam, primary school to JC and IB, past or present (English, Mother Tongue, Additional Mathematics, Combined Humanities, Principles of Accounts, General Paper, Project Work, Character and Citizenship Education, a third language). The short forms count (A Math, POA, GP, CCE). Rarity is set by hand: the subjects every student takes first, electives, third languages and old subjects last.',
    async fill(a) { for (const c of ext('sg-subject.json')) a.add(c.name, c.aliases, { sig: c.sig, src: 'SEAB syllabuses (PSLE, N, O and A-Level), MOE' }) } },
].filter((q) => !REMOVED.has(q.id))
// people: "Lee Kuan Yew" also as "Kuan Yew Lee"? No: Singaporeans write names their own way; only drop titles and middle dots
const speciesNames = (s) => [...s.en, ...(s.sci ? [s.sci] : [])].flatMap((n) => { const m = /^(.+?)\s*\((.+)\)$/.exec(n); return m ? [m[1], m[2]] : [n] }).filter((n) => !/^(Africa|Asia|Europe|America|Australia|Singapore|Malaysia|Indonesia|India|China|Japan|Borneo|Sumatra|Java)$/i.test(n))
const NOT_PERSON = /^(Hong Kong|Singapore|Malaysia|Indonesia|China|India|Africa|Asia|Europe|unknown)$/i
function personForms(n) { return [n.replace(/^(Dr|Mr|Mrs|Ms|Madam|Datuk|Dato'?|Tan Sri|Sir|Professor|Prof)\.? /i, ''), n.replace(/\s*\(.*\)$/, ''), n.replace(/\./g, ''), n.replace(/,\s*(JP|PJG|BBM|PBM|PPA|SC)$/i, ''), n.replace(/ bin(te)? /i, ' ')].filter((x) => x.length >= 4 && x !== n) }

// ---------- kopitiam orders: every combination, the plainest first
function kopi(a) {
  const BASE = [['Kopi', 100], ['Teh', 95], ['Milo', 60], ['Cham', 30], ['Horlicks', 25], ['Ovaltine', 20], ['Neslo', 15], ['Yuan Yang', 12], ['Tak Kiu', 10]]
  const MILK = [['', 0], ['O', 6], ['C', 6]]
  const SUGAR = [['', 0], ['Kosong', 5], ['Siew Dai', 4, ['Siu Dai', 'Siew Tai']], ['Ga Dai', 2, ['Gah Dai', 'Ka Dai']]]
  const STRENGTH = [['', 0], ['Gao', 3, ['Gau', 'Kao']], ['Po', 1], ['Di Lo', 0, ['Di Loh', 'Dilo']]]
  const TEMP = [['', 0], ['Peng', 5, ['Ping']], ['Pua Sio', 0]]
  const perms = (xs) => xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]))
  for (const [b, bs] of BASE) for (const [m, ms] of MILK) for (const [s, ss, sa] of SUGAR) for (const [g, gs, ga] of STRENGTH) for (const [t, ts, ta] of TEMP) {
    const coffeeTea = ['Kopi', 'Teh', 'Cham', 'Yuan Yang'].includes(b)
    if (!coffeeTea && (g === 'Di Lo' || g === 'Po' || m === 'C')) continue
    if (['Neslo', 'Tak Kiu', 'Ovaltine'].includes(b) && (s === 'Ga Dai' || t === 'Pua Sio')) continue
    const mods = [s, g, t].filter(Boolean)
    const head = [b, m].filter(Boolean).join('-')
    const name = [head, ...mods].join(' ')
    const n = mods.length + (m ? 1 : 0)
    const aliases = new Set()
    for (const p of perms(mods)) { aliases.add([head, ...p].join(' ')); aliases.add([b, m, ...p].filter(Boolean).join(' ')) }
    for (const [x, alts] of [[s, sa], [g, ga], [t, ta]]) if (x && alts) for (const alt of alts) aliases.add(name.replace(x, alt))
    a.add(name, [...aliases].slice(0, 40), { sig: bs + ms + ss + gs + ts - n * 18, src: 'kopitiam words' })
  }
  for (const [n, s] of [['Teh Tarik', 90], ['Milo Dinosaur', 85], ['Kopi Tarik', 40], ['Teh Halia', 50], ['Teh Halia Tarik', 30], ['Milo Godzilla', 40], ['Milo Tarik', 20], ['Bandung', 70], ['Sirap', 30], ['Sirap Bandung', 25], ['Michael Jackson', 40], ['Lime Juice', 50], ['Barley', 55], ['Chin Chow', 30], ['Soya Bean', 40], ['Sugarcane', 40], ['Ice Lemon Tea', 45], ['Kopi Sua', 5], ['Teh Sua', 5], ['Kopi Kosong', 70], ['Teh Kosong', 50], ['Bandung Peng', 20], ['Teh Masala', 10], ['Kopi Halia', 8], ['Teh Cino', 10], ['Horlicks Dinosaur', 10], ['Ovaltine Dinosaur', 5], ['Milo Peng', 50], ['Yuan Yang Peng', 10], ['Kopi Peng', 75], ['Teh Peng', 70], ['Kopi O Peng', 60], ['Teh O Ice Limau', 15], ['Teh O Limau', 15], ['Lemon Tea', 30], ['Grass Jelly', 15], ['Air Bandung', 10], ['Teh Bing', 5], ['Kopi Bing', 5], ['Water Chestnut', 10], ['Winter Melon', 20], ['Luo Han Guo', 10], ['Chrysanthemum Tea', 20], ['Coconut', 20], ['Calamansi Juice', 15], ['Sour Plum', 10], ['Soya Bean Grass Jelly', 15], ['Iced Milo', 40], ['Hot Milo', 30], ['Teh Tarik Peng', 20], ['Kopi Siew Siew Dai', 5], ['Teh Siew Siew Dai', 5]])
    a.add(n, [n.replace(' Peng', ' Ice'), n.replace(/-/g, ' ')], { sig: s, src: 'kopitiam words' })
}

// ---------- rarity and output
async function build(q) {
  const a = new List(q)
  const head = HEADS[q.id] ?? []
  const later = []
  head.forEach((line, i) => {
    const check = /\?\s*$/.test(line); const [n, ...al] = line.replace(/\?\s*$/, '').split('|').map((x) => x.trim())
    if (check) later.push([n, al]); else a.add(n, al, { head: i, src: 'hand list' })
  })
  if (q.fill) await q.fill(a)
  for (const [n, al] of later) { const it = a.find([n, ...al]); if (it) { for (const x of al) if (!a.byKey.has(key(x))) { a.byKey.set(key(x), it); it.aliases.push(x) } } }
  const items = a.items
  items.sort((x, y) => (x.head ?? 1e9) - (y.head ?? 1e9) || y.sig - x.sig || x.name.localeCompare(y.name))
  const cuts = q.cuts ?? [10, 30, 70, 150, 310]
  items.forEach((it, i) => { it.tier = cuts.findIndex((c) => i < c); if (it.tier < 0) it.tier = 5 })
  const out = { id: q.id, category: q.cat, genre: 'For Singaporeans :)', prompt: q.prompt, rules: q.rules, answers: items.map((it) => ({ name: it.name, tier: it.tier, ...(it.aliases.length ? { aliases: [...new Set(it.aliases)].slice(0, 40) } : {}), src: [...it.srcs].join(', ') })) }
  fs.writeFileSync(path.join(OUT, q.id + '.json'), JSON.stringify(out))
  const bySrc = {}; for (const it of items) for (const s of it.srcs) bySrc[s] = (bySrc[s] ?? 0) + 1
  return { id: q.id, prompt: q.prompt, n: items.length, aliases: items.reduce((s, it) => s + it.aliases.length, 0), bySrc }
}
if (require.main === module) (async () => {
  const only = process.argv.slice(2)
  const lines = []
  for (const q of Q.filter((q) => !only.length || only.includes(q.id))) {
    const t = Date.now()
    try { const s = await build(q); const line = `${s.id.padEnd(22)} ${String(s.n).padStart(7)} answers ${String(s.aliases).padStart(7)} other spellings  ${Object.entries(s.bySrc).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ' ' + v).join(', ')}  (${Math.round((Date.now() - t) / 1000)} s)`; console.log(line); lines.push(line) }
    catch (e) { console.log(q.id, 'FAILED', e.stack.slice(0, 400)); lines.push(q.id + ' FAILED') }
  }
  fs.writeFileSync(path.join(OUT, only.length ? `summary-${only.join('-')}.txt` : 'summary.txt'), lines.join('\n'))
})()
module.exports = { Q }
