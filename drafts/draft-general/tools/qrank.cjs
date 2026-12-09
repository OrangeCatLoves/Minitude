// How well-known each answer is around the world: its QRank (the views of a topic's pages over the past year, summed over EVERY language
// and project of Wikipedia; https://qrank.toolforge.org, the file of 1 Dec 2026). English page views alone lean towards news and English
// readers (Israel 3rd and France 18th, Paraguay Mythic); QRank counts readers of every language.
//   node qrank.cjs <in.json: [{name, title?}]> <qrank.csv.gz> <out.json>
// Each article is resolved on English Wikipedia (redirects followed) to its Wikidata id, then looked up in the QRank file (streamed).
const fs = require('fs'), zlib = require('zlib'), readline = require('readline')
const UA = { 'User-Agent': 'rarity-research-script/1.0 (offline, one run)' }
const [, , IN, QR, OUT] = process.argv
const items = JSON.parse(fs.readFileSync(IN, 'utf8'))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function getJson(url) {
  for (let k = 0; k < 8; k++) {
    let r
    try { r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) }) } catch { await sleep(3000 * (k + 1)); continue }
    if (r.ok) return r.json()
    await sleep((Number(r.headers.get('retry-after')) || 5 * (k + 1)) * 1000)
  }
  throw new Error('failed: ' + url)
}
;(async () => {
  const titles = items.map((i) => i.title || i.name)
  const qid = new Map()
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50)
    const j = await getJson('https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=' + encodeURIComponent(batch.join('|')))
    const norm = new Map((j.query.normalized || []).map((n) => [n.from, n.to]))
    const redir = new Map((j.query.redirects || []).map((n) => [n.from, n.to]))
    const pages = Object.values(j.query.pages)
    for (const t of batch) {
      let x = norm.get(t) || t
      x = redir.get(x) || x
      const p = pages.find((pg) => pg.title === x)
      qid.set(t, p?.pageprops?.wikibase_item ? { q: p.pageprops.wikibase_item, article: x } : null)
    }
    await sleep(500)
  }
  const want = new Set([...qid.values()].filter(Boolean).map((v) => v.q))
  const rank = new Map()
  const rl = readline.createInterface({ input: fs.createReadStream(QR).pipe(zlib.createGunzip()) })
  for await (const line of rl) {
    const c = line.indexOf(',')
    const q = line.slice(0, c)
    if (want.has(q)) rank.set(q, Number(line.slice(c + 1)))
  }
  const out = items.map((it) => {
    const v = qid.get(it.title || it.name)
    return { name: it.name, article: v?.article ?? null, qid: v?.q ?? null, views: v ? rank.get(v.q) ?? 0 : 0 }
  })
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
  const bad = out.filter((o) => !o.qid || !o.views)
  console.log(`${out.length} answers, ${bad.length} without a rank:`, bad.map((b) => `${b.name} (${b.article})`).join('; ') || 'none')
})().catch((e) => { console.error(e); process.exit(1) })
