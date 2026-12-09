// How well-known each answer is, measured: the views of its English Wikipedia article over three years (Jan 2023 to Dec 2025), from the public
// Wikimedia pageviews API. Used to give rarities that follow fame and nothing else (the owner, 5 Dec 2026: "the rarity is truly based on how
// well-known the country actually is").
//   node pageviews.cjs <in.json: [{name, title?}]> <out.json>      (title = the article, when it differs from the name; resolved with redirects)
const fs = require('fs')
const UA = { 'User-Agent': 'rarity-research-script/1.0 (offline, one run)' }
const [, , IN, OUT] = process.argv
const items = JSON.parse(fs.readFileSync(IN, 'utf8'))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getJson(url) {
  for (let k = 0; k < 8; k++) {
    let r
    try { r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) }) } catch (e) { console.error('  network error, retrying'); await sleep(3000 * (k + 1)); continue }
    if (r.status === 404) return null
    if (r.ok) return r.json()
    const wait = Number(r.headers.get('retry-after')) || 5 * (k + 1)
    console.error(`  ${r.status}, waiting ${wait} s`)
    await sleep(wait * 1000)
  }
  throw new Error('failed: ' + url)
}

;(async () => {
  // 1. the article each name leads to (following redirects), and whether it is a disambiguation page
  const titles = items.map((i) => i.title || i.name)
  const resolved = new Map(), disamb = new Set()
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50)
    const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=disambiguation&titles=' + encodeURIComponent(batch.join('|'))
    const j = await getJson(url)
    const norm = new Map((j.query.normalized || []).map((n) => [n.from, n.to]))
    const redir = new Map((j.query.redirects || []).map((n) => [n.from, n.to]))
    const pages = Object.values(j.query.pages)
    for (const t of batch) {
      let x = norm.get(t) || t
      x = redir.get(x) || x
      const page = pages.find((p) => p.title === x)
      resolved.set(t, page && !('missing' in page) ? x : null)
      if (page?.pageprops && 'disambiguation' in page.pageprops) disamb.add(t)
    }
  }
  // 2. the views of each article, three years
  const out = []
  const CACHE = OUT + '.cache.json'
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {}
  for (const it of items) {
    const t = resolved.get(it.title || it.name)
    let views = null
    if (t && t in cache) views = cache[t]
    else if (t) {
      const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${encodeURIComponent(t.replace(/ /g, '_'))}/monthly/2023010100/2025123100`
      const j = await getJson(url)
      views = j ? j.items.reduce((s, m) => s + m.views, 0) : 0
      cache[t] = views
      fs.writeFileSync(CACHE, JSON.stringify(cache))
      await sleep(400)
    }
    out.push({ name: it.name, article: t, views, disambiguation: disamb.has(it.title || it.name) })
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
  const bad = out.filter((o) => !o.article || o.disambiguation || !o.views)
  console.log(`${out.length} answers, ${bad.length} to check:`, bad.map((b) => `${b.name} (${b.article ?? 'no article'}${b.disambiguation ? ', disambiguation' : ''})`).join('; ') || 'none')
})().catch((e) => { console.error(e); process.exit(1) })
