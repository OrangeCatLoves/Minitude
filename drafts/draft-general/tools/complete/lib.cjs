// Shared helpers for the complete answer lists (plan: drafts/draft-general/PLAN.md). Offline only; nothing here runs in the game.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), readline = require('readline')
const UA = { 'User-Agent': 'answer-list-research/1.0 (offline, small volume)' }
// Wikimedia asks automated tools to say how to reach their operator. The owner sets the contact HIMSELF in the user environment variable
// WIKI_CONTACT (setx WIKI_CONTACT "...": never written into this public repository); it is sent only to Wikimedia's own sites.
function contact() {
  if (process.env.WIKI_CONTACT) return process.env.WIKI_CONTACT.trim()
  try { // a variable set with setx after this program's parent started is only in the registry
    const out = require('child_process').execFileSync('reg', ['query', 'HKCU\Environment', '/v', 'WIKI_CONTACT'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    const m = out.match(/WIKI_CONTACT\s+REG_\w+\s+(.+)/)
    return m ? m[1].trim() : ''
  } catch { return '' }
}
const CONTACT = contact()
const uaFor = (url) => CONTACT && /^https:\/\/([a-z-]+\.)*(wikipedia|wikidata|wikimedia)\.org\//.test(url) ? { 'User-Agent': `answer-list-research/1.0 (${CONTACT})` } : UA
const OUT = 'C:/Users/weibi/minitude/list-build/complete'
const CACHE = path.join(OUT, '_cache')
fs.mkdirSync(CACHE, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const hash = (s) => require('crypto').createHash('sha1').update(s).digest('hex').slice(0, 16)

/** GET with retries, honouring Retry-After; cached on disk by URL (so a rerun costs nothing) */
async function get(url, { json = true, headers = {}, cache = true, cacheKey = url, tries = 8, wait = 120000 } = {}) {
  const file = path.join(CACHE, hash(cacheKey) + (json ? '.json' : '.txt'))
  if (cache && fs.existsSync(file)) { const t = fs.readFileSync(file, 'utf8'); return json ? JSON.parse(t) : t }
  for (let k = 0; k < tries; k++) {
    let r
    try { r = await fetch(url, { headers: { ...uaFor(url), ...headers }, signal: AbortSignal.timeout(wait) }) } catch { await sleep(3000 * (k + 1)); continue }
    if (r.status === 404) return null
    if (r.ok) {
      const t = await r.text()
      let v = t
      if (json) { try { v = JSON.parse(t) } catch { await sleep(5000 * (k + 1)); continue } } // a query that timed out mid-answer: never kept
      if (cache) fs.writeFileSync(file, t)
      if (!CONTACT && /wikipedia\.org\//.test(url)) await sleep(1000) // no contact: one request a second keeps under Wikipedia's limits
      return v
    }
    const after = Number(r.headers.get('retry-after')) || 5 * (k + 1)
    stats.refused++; if (process.env.LOG_REFUSED) console.error(`  ${r.status} from ${new URL(url).host}, waiting ${after} s`)
    await sleep(after * 1000)
  }
  throw new Error('failed: ' + url)
}

/** a Wikidata SPARQL query -> rows of plain values (QIDs shortened) */
async function sparql(query) {
  const j = await get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query), { headers: { Accept: 'application/sparql-results+json' } })
  return j.results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value.replace('http://www.wikidata.org/entity/', '')])))
}

/** Latin-script language codes whose labels a player could type on an English keyboard (accents are folded by the game) */
const LATIN = new Set('en en-gb en-us en-ca simple fr de es it pt pt-br nl sv da nb nn no fi is et lv lt pl cs sk sl hr bs sr-el sq ro hu tr az uz tk ms id jv su tl ceb war vi ga gd cy br eu ca gl oc co lb rm fur lmo vec nap scn sc la eo ia ht sw zu xh af st tn so ha yo ig wo mg rw rn ln kg lg om ny sn mt fo kl haw mi sm to fj ty gn qu ay nah'.split(' '))

/**
 * labels (every Latin-script language), aliases (Latin-script), the English description and the number of Wikipedia pages of items,
 * through the query service, 150 items at a time (the wbgetentities API throttles anonymous tools).
 */
async function labelsOf(qids) {
  const out = new Map()
  const langs = [...LATIN].map((l) => `"${l}"`).join(',')
  for (let i = 0; i < qids.length; i += 150) {
    const vals = qids.slice(i, i + 150).map((q) => 'wd:' + q).join(' ')
    const rows = await sparql(`SELECT ?item ?n ?kind ?lang ?sl WHERE { VALUES ?item { ${vals} }
      OPTIONAL { ?item wikibase:sitelinks ?sl }
      { ?item rdfs:label ?n . BIND("label" AS ?kind) } UNION { ?item skos:altLabel ?n . BIND("alias" AS ?kind) } UNION { ?item schema:description ?n . FILTER(LANG(?n) = "en") BIND("desc" AS ?kind) }
      BIND(LANG(?n) AS ?lang) FILTER(?lang IN (${langs})) }`)
    for (const r of rows) {
      const e = out.get(r.item) ?? { en: null, names: [], desc: null, sitelinks: Number(r.sl ?? 0) }
      if (r.kind === 'desc') e.desc = r.n
      else {
        if (r.kind === 'label' && (r.lang === 'en' || (!e.en && (r.lang === 'en-gb' || r.lang === 'simple')))) e.en = r.n
        if (!e.names.includes(r.n) && /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{S}]+$/u.test(r.n)) e.names.push(r.n) // what a player can type
      }
      out.set(r.item, e)
    }
    if (i % 3000 === 0) process.stderr.write(`  labels ${i}/${qids.length}
`)
  }
  return out
}

/** QRank (readers in every language of Wikipedia, past year) for a set of QIDs: streamed from the downloaded file */
async function qrankOf(qids) {
  const want = new Set(qids), rank = new Map()
  const file = 'C:/Users/weibi/.claude/jobs/4870694a/tmp/qrank/qrank.csv.gz'
  const rl = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()) })
  for await (const line of rl) { const c = line.indexOf(','); const q = line.slice(0, c); if (want.has(q)) rank.set(q, Number(line.slice(c + 1))) }
  return rank
}

/** ISO 3166 alpha-2 code of every country item (for coverage by country) */
async function countryCodes() {
  const rows = await sparql('SELECT ?c ?code ?label WHERE { ?c wdt:P297 ?code . ?c rdfs:label ?label FILTER(LANG(?label)="en") }')
  const byQ = new Map(), name = new Map()
  for (const r of rows) { byQ.set(r.c, r.code.toLowerCase()); name.set(r.code.toLowerCase(), r.label) }
  return { byQ, name }
}

/** fold a name for comparing (the game's own normalize is stricter; this is for de-duplicating sources) */
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim()

/**
 * Rarity by measured fame, with the counts the bank has always used for big lists: the 10 best-known answers Common, the next 20 Uncommon,
 * 40 Rare, 80 Exotic, 160 Legendary, every other one Mythic. Fame = QRank (readers in every language), then the number of Wikipedia
 * languages; an answer no source knows is Mythic.
 */
function tiersByFame(answers, counts = [10, 20, 40, 80, 160]) {
  const known = answers.filter((a) => a.fame > 0).sort((a, b) => b.fame - a.fame)
  let i = 0
  counts.forEach((c, tier) => { for (let k = 0; k < c && i < known.length; k++, i++) known[i].tier = tier })
  for (; i < known.length; i++) known[i].tier = 5
  for (const a of answers) if (!(a.fame > 0)) a.tier = 5
}


/** the Wikipedias (not Commons, Wikibooks ...) an item has a page on: { wiki: 'frwiki', lang: 'fr', title } */
async function wikipediaPages(qid) {
  const e = await get('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=sitelinks&ids=' + qid)
  const sl = e?.entities?.[qid]?.sitelinks ?? {}
  return Object.values(sl).filter((s) => /^[a-z_]+wiki$/.test(s.site) && !['commonswiki', 'specieswiki', 'metawiki', 'wikidatawiki', 'mediawikiwiki', 'sourceswiki'].includes(s.site))
    .map((s) => ({ wiki: s.site, lang: s.site.replace(/wiki$/, '').replace(/_/g, '-'), title: s.title }))
}
const apiOf = (lang) => `https://${lang}.wikipedia.org/w/api.php?format=json&formatversion=2`

/** Wikidata items of the articles in a category of EVERY Wikipedia that has it, down `depth` levels of subcategories -> Map qid -> Set of langs */
async function categoryItems(categoryQid, depth = 2) {
  if (process.env.SKIP_WIKIPEDIA) return new Map()
  // PetScan (a Wikimedia tool that reads Wikipedia's own database): a whole category tree, with Wikidata ids, in ONE request per language
  const found = new Map()
  for (const p of await wikipediaPages(categoryQid)) {
    const cat = p.title.replace(/^[^:]+:/, '')
    const url = `https://petscan.wmcloud.org/?language=${encodeURIComponent(p.lang)}&project=wikipedia&categories=${encodeURIComponent(cat)}&depth=${depth}&ns%5B0%5D=1&format=json&wikidata_item=any&doit=1`
    let j
    try { j = await get(url, { tries: 4, wait: 300000 }) } catch { console.error('  PetScan failed for ' + p.lang + ' ' + cat); failures.push('petscan ' + p.lang + ' ' + cat); continue }
    for (const pg of j?.['*']?.[0]?.a?.['*'] ?? []) {
      const q = pg.q || pg.metadata?.wikidata
      if (!q) continue
      if (!found.has(q)) found.set(q, new Set()); found.get(q).add(p.lang)
    }
    await sleep(1500)
  }
  return found
}

/** Wikidata items of the articles a page links to, in every Wikipedia that has the page (for "List of ..." articles) -> Map qid -> Set of langs */
async function listItems(pageQid) {
  if (process.env.SKIP_WIKIPEDIA) return new Map() // Wikipedia throttles anonymous tools: skipped until a contact is set
  const found = new Map()
  for (const p of await wikipediaPages(pageQid)) {
    const titles = new Set(); let cont = ''
    do {
      const j = await get(`${apiOf(p.lang)}&action=query&prop=links&titles=${encodeURIComponent(p.title)}&plnamespace=0&pllimit=500${cont}`)
      for (const pg of j?.query?.pages ?? []) for (const l of pg.links ?? []) titles.add(l.title)
      cont = j?.continue?.plcontinue ? '&plcontinue=' + encodeURIComponent(j.continue.plcontinue) : ''
    } while (cont)
    for (const q of await itemsOfTitles(p.lang, [...titles])) { if (!found.has(q)) found.set(q, new Set()); found.get(q).add(p.lang) }
  }
  return found
}

/** page titles of one Wikipedia -> their Wikidata items (redirects followed) */
async function itemsOfTitles(lang, titles) {
  const out = []
  for (let i = 0; i < titles.length; i += 50) {
    const j = await get(`${apiOf(lang)}&action=query&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=${encodeURIComponent(titles.slice(i, i + 50).join('|'))}`)
    for (const pg of j?.query?.pages ?? []) if (pg.pageprops?.wikibase_item) out.push(pg.pageprops.wikibase_item)
  }
  return out
}

/** which of these items are a kind of one of the classes (P31 or P279, through subclasses), checked 300 at a time */
async function ofKind(qids, classes) {
  const ok = new Set()
  for (let i = 0; i < qids.length; i += 300) {
    const ids = qids.slice(i, i + 300).map((q) => 'wd:' + q).join(' ')
    const rows = await sparql(`SELECT DISTINCT ?item WHERE { VALUES ?item { ${ids} } VALUES ?cls { ${classes.map((c) => 'wd:' + c).join(' ')} } { ?item wdt:P31/wdt:P279* ?cls } UNION { ?item wdt:P279+ ?cls } }`)
    for (const r of rows) ok.add(r.item)
  }
  return ok
}

/** country (ISO alpha-2) of items: country of origin (P495), else country (P17) */
async function countriesOf(qids) {
  const out = new Map()
  for (let i = 0; i < qids.length; i += 300) {
    const ids = qids.slice(i, i + 300).map((q) => 'wd:' + q).join(' ')
    const rows = await sparql(`SELECT ?item ?cc WHERE { VALUES ?item { ${ids} } { ?item wdt:P495/wdt:P297 ?cc } UNION { ?item wdt:P17/wdt:P297 ?cc } UNION { ?item wdt:P27/wdt:P297 ?cc } }`)
    for (const r of rows) { if (!out.has(r.item)) out.set(r.item, new Set()); out.get(r.item).add(r.cc.toLowerCase()) }
  }
  return out
}

/** every subclass of the classes (the class itself included), as a VALUES list for fast queries */
async function kindsOf(classes) {
  const set = new Set(classes)
  for (const c of classes) for (const r of await sparql(`SELECT ?k WHERE { ?k wdt:P279+ wd:${c} . }`)) set.add(r.k)
  return [...set]
}
/** items whose P31 is one of `kinds`, optionally in one country; failures are reported, not fatal */
async function itemsOfKinds(kinds, extra = '', size = 200) {
  const out = []
  for (let i = 0; i < kinds.length; i += size) {
    const part = kinds.slice(i, i + size)
    const vals = part.map((k) => 'wd:' + k).join(' ')
    try { out.push(...await sparql(`SELECT ?item WHERE { VALUES ?k { ${vals} } ?item wdt:P31 ?k . ${extra} }`)) } catch (e) {
      // too heavy at once: the same question in smaller pieces (one kind at a time at the end)
      if (part.length > 1) { out.push(...await itemsOfKinds(part, extra, Math.max(1, Math.ceil(part.length / 8)))); continue }
      console.error('  query failed, skipped: ' + part[0] + ' ' + extra.slice(0, 60)); failures.push(part[0] + ' ' + extra)
    }
  }
  return out
}
const failures = []
const stats = { refused: 0 }

/** words that name a kind of shop in many languages: a shop called just this is not a chain */
const SHOP_WORDS = /^(super ?market|supermercado|supermarch[eé]|supermarkt|supermercato|supermarket|mini ?market|minimarket|minimercado|superette|sup[eé]rette|[eé]picerie|alimentation|tienda|abarrotes|bodega|colmado|pulper[ií]a|mercearia|mercado|market|boutique|shop|store|kiosk|kiosque|quiosco|pharmacy|pharmacie|farmacia|farm[aá]cia|apotheke|apteka|drogaria|droguer[ií]a|chemist|bakery|boulangerie|panader[ií]a|padaria|hardware|ferreter[ií]a|ferragem|quincaillerie|librer[ií]a|librairie|bookshop|duka|duka la dawa|maduka|toko|kedai|warung|sari-sari|sari sari store|magasin|magazin|magazyn|sklep|prodavnica|trgovina|bolt|butik|dukkan|bakkal|market\s?\d*)$/i

/**
 * Shop chains seen on OpenStreetMap in one country: a brand (or, failing that, a name) carried by at least `min` shops of the given kinds.
 * For countries the other sources barely cover. -> Map name -> number of shops
 */
// words that name a kind of shop, a place or a filler in the languages OpenStreetMap shops are named in
const SHOPPISH = new Set(('shop store stores market markets mart supermarket supermarche supermarché supermercado mini minimarket superette supérette boutique magasin '
  + 'pharmacie pharmacy farmacia drugstore chemist apotheke boulangerie bakery bakeshop patisserie pâtisserie panaderia panadería padaria cake cakes bread '
  + 'hardware quincaillerie ferreteria ferretería ferragem spare spares parts photocopy stationery stationary librairie bookshop books bijouterie jewellery jewelry '
  + 'phone phones mobile mobiles gsm electronics electronic electrical eclairage éclairage fashion clothes clothing tailor shoes collection '
  + 'general générale generale business center centre centro services service enterprise enterprises entreprise company co ltd sarl inc limited '
  + 'shopping mall plaza bazaar bazar duka reja dawa maduka kiosk kiosque depot dépot dépôt alimentation epicerie épicerie tienda abarrotes '
  + 'chez maison de du des la le les et and the of an new city town central grand petit big small best good super china chinese indian '
  + 'liquor wine beer drinks drink soft eggs wholesale retail dieu seul maitre maître grace grâce tout puissant').split(' '))
const onlyShopWords = (n) => n.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).every((w) => SHOPPISH.has(w) || w.length < 3)
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
async function osmChains(iso2, shopKinds, amenityKinds = [], min = 2, server = 0) {
  const q = `[out:json][timeout:300];area["ISO3166-1"="${iso2.toUpperCase()}"][admin_level=2]->.a;(nwr(area.a)[shop~"^(${shopKinds.join('|')})$"];${amenityKinds.length ? `nwr(area.a)[amenity~"^(${amenityKinds.join('|')})$"];` : ''});out tags;`
  // the same answer whichever server gives it; each server gets two tries of up to 3 minutes, then the next one
  let j, last
  for (let k = 0; k < OVERPASS.length && j === undefined; k++) {
    try { j = await get(OVERPASS[(server + k) % OVERPASS.length] + '?data=' + encodeURIComponent(q), { cacheKey: OVERPASS[0] + '?data=' + encodeURIComponent(q), tries: 1, wait: 150000 }) } catch (e) { last = e }
  }
  if (j === undefined) throw last
  // a chain is a BRAND carried by `min` shops or more, or a plain name on five shops or more that is not just shop words
  // ("Pharmacie du Centre", "Phone Shop", "Chinese Shop" are many single shops, not chains)
  const brand = new Map(), named = new Map()
  for (const e of j?.elements ?? []) {
    const t = e.tags ?? {}
    const b = (t['brand:en'] || t.brand || '').trim(), n = (t['name:en'] || t.name || '').trim()
    if (b) { if (!SHOP_WORDS.test(b) && b.length >= 3 && !/^\d+$/.test(b) && !onlyShopWords(b)) brand.set(b, (brand.get(b) ?? 0) + 1); continue }
    if (!n || SHOP_WORDS.test(n) || n.length < 3 || /^\d+$/.test(n) || onlyShopWords(n) || /\b(pasal|medical hall|kirana)\b/i.test(n)) continue
    named.set(n, (named.get(n) ?? 0) + 1)
  }
  const out = new Map([...brand].filter(([, c]) => c >= min))
  for (const [n, c] of named) if (c >= 5 && !out.has(n)) out.set(n, c)
  return out
}

module.exports = { hasContact: () => !!CONTACT, osmChains, SHOP_WORDS, kindsOf, itemsOfKinds, failures, get, sparql, labelsOf, qrankOf, countryCodes, key, tiersByFame, sleep, OUT, CACHE, LATIN, wikipediaPages, categoryItems, listItems, itemsOfTitles, ofKind, countriesOf }

/**
 * QLever (a fast public copy of Wikidata, University of Freiburg) for the BIG questions the Wikidata query service times out on.
 * The answer is saved to the cache as tab-separated text and read back line by line: onRow(array of plain values, QIDs shortened).
 */
const QLEVER_PREFIX = 'PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX skos: <http://www.w3.org/2004/02/skos/core#> PREFIX schema: <http://schema.org/> '
async function qlever(query, onRow) {
  const url = 'https://qlever.cs.uni-freiburg.de/api/wikidata?query=' + encodeURIComponent(QLEVER_PREFIX + query)
  const file = path.join(CACHE, hash(url) + '.tsv')
  if (!fs.existsSync(file)) {
    for (let k = 0; ; k++) {
      try {
        const r = await fetch(url, { headers: { ...UA, Accept: 'text/tab-separated-values' }, signal: AbortSignal.timeout(600000) })
        if (!r.ok) throw new Error('QLever ' + r.status + ' ' + (await r.text()).slice(0, 2000))
        const tmp = file + '.part'
        await require('stream/promises').pipeline(require('stream').Readable.fromWeb(r.body), fs.createWriteStream(tmp))
        fs.renameSync(tmp, file)
        break
      } catch (e) {
        const wait = /retry in (\d+)s/.exec(e.message)
        if (wait && k < 60) { await sleep((Number(wait[1]) + 2) * 1000); continue } // the per-user query-time budget: wait as asked
        if (/QLever 429/.test(e.message) && k < 30) { console.error('  QLever busy for us, waiting 2 minutes'); await sleep(120000); continue } // the gateway's own limit
        if (k >= 2) throw e; console.error('  ' + e.message.slice(0, 200) + ', retrying'); await sleep(60000)
      }
    }
  }
  const rl = require('readline').createInterface({ input: fs.createReadStream(file, 'utf8'), crlfDelay: Infinity })
  let first = true, n = 0
  const plain = (v) => {
    if (!v) return null
    let m = v.match(/^<http:\/\/www\.wikidata\.org\/entity\/(Q\d+)>$/); if (m) return m[1]
    m = v.match(/^"(.*)"(?:@([\w-]+)|\^\^<[^>]+>)?$/)
    if (m) { const text = m[1].replace(/\\(.)/g, (_, c) => ({ t: '\t', n: '\n', r: '\r' })[c] ?? c); return m[2] ? { v: text, lang: m[2] } : text }
    return v
  }
  for await (const line of rl) { if (first) { first = false; continue } if (!line) continue; onRow(line.split('\t').map(plain)); n++ }
  return n
}
module.exports.qlever = qlever
