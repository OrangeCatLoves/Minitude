// The big lists of Singapore YouTube channels, read and merged: HypeAuditor's top 50 for Singapore in every category (ranked by Singapore
// audience), youtubers.me's top 1,000 channels in Singapore, NoxInfluencer's and Playboard's Singapore charts, and Wikidata's people and
// organisations from Singapore with a YouTube channel ID (P2397).
//   node ytlists.cjs      saves the pages in list-build/complete/sg/creators/lists/; writes people/yt-lists.json
//                         [{ name, handle, subs, src: [...], cats: [...] }]
const fs = require('fs'), path = require('path'), L = require('../lib.cjs')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/creators/lists/'; fs.mkdirSync(DIR, { recursive: true })
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/people/yt-lists.json'
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en' }
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const HYPE = ['all', 'animals-pets', 'animation', 'asmr', 'autos-vehicles', 'beauty', 'daily-vlogs', 'design-art', 'diy-life-hacks', 'education', 'family-parenting', 'fashion', 'fitness',
  'food-drinks', 'health-self-help', 'humor', 'movies', 'music-dance', 'mystery', 'news-politics', 'science-technology', 'show', 'sports', 'toys', 'travel', 'video-games', 'military', 'trucks', 'adult']
async function get(url, file) {
  const f = DIR + file; if (fs.existsSync(f) && fs.statSync(f).size > 20000) return fs.readFileSync(f, 'utf8')
  for (let k = 0; k < 3; k++) { try { const t = await (await fetch(url, { headers: UA })).text(); fs.writeFileSync(f, t); await sleep(2500); return t } catch { await sleep(10000) } }
  return ''
}
const num = (s) => { const m = /^([\d.,]+)\s*([KMB]?)$/i.exec((s ?? '').trim()); return m ? Math.round(parseFloat(m[1].replace(/,/g, '')) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] ?? 1)) : null }
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').split('\n').map((s) => s.trim()).filter((s) => s && s !== '&zwnj;')
;(async () => {
  const all = new Map()
  const put = (name, handle, subs, src, cat, id) => {
    name = (name ?? '').trim(); if (!name) return; const k = (handle || name).toLowerCase()
    const o = all.get(k) ?? { name, handle: handle ?? null, subs: 0, src: [], cats: [] }; o.subs = Math.max(o.subs, subs ?? 0); if (!o.src.includes(src)) o.src.push(src); if (cat && !o.cats.includes(cat)) o.cats.push(cat); if (id) o.id = id; all.set(k, o)
  }
  // HypeAuditor: rank, handle, name, categories..., subscribers, views, likes, comments, "Preview"
  for (const c of HYPE) {
    const h = await get(`https://hypeauditor.com/top-youtube-${c}-singapore/`, `hype-${c}.html`)
    if (!/<title>[^<]*Singapore/.test(h)) { console.log('HypeAuditor', c, 'no Singapore list'); continue }
    let n = 0
    // each channel: its picture (channel ID in the address) with "Name @handle" as the alt text, then its numbers
    const marks = [...h.matchAll(/user\/(UC[\w-]{22})\.jpg[^>]*alt="([^"]*?) @([^"]+)"/g)]
    marks.forEach((m, i) => {
      const seg = text(h.slice(m.index, marks[i + 1]?.index ?? m.index + 6000)); const nums = seg.map(num).filter((x) => x !== null)
      put(m[2].replace(/&amp;/g, '&').replace(/&#0?39;/g, "'"), m[3], nums[0] ?? 0, 'HypeAuditor', c, m[1]); n++
    })
    console.log('HypeAuditor', c, n)
  }
  // youtubers.me top 1000: |rank|name|subscribers|views|videos|category|started|
  const y = await get('https://us.youtubers.me/singapore/all/top-1000-youtube-channels-in-singapore', 'youtubersme-1000.html')
  let n = 0
  for (const m of y.matchAll(/<tr[\s\S]*?<\/tr>/g)) {
    const cells = [...m[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").trim())
    if (cells.length >= 6 && /^\d+$/.test(cells[0])) { put(cells[1], null, Number(cells[2].replace(/,/g, '')), 'youtubers.me', cells[5]); n++ }
  }
  console.log('youtubers.me', n)
  // Wikidata: YouTube channel IDs of Singapore people and organisations
  const rows = []
  await L.qlever(`SELECT ?item ?l ?yt WHERE { ?item wdt:P2397 ?yt . { ?item wdt:P27 wd:Q334 } UNION { ?item wdt:P17 wd:Q334 } UNION { ?item wdt:P19 ?b . ?b wdt:P17 wd:Q334 } UNION { ?item wdt:P495 wd:Q334 } ?item rdfs:label ?l FILTER(LANG(?l) = "en") }`, (r) => rows.push(r.map((v) => (v && typeof v === 'object' ? v.value ?? Object.values(v)[0] : v))))
  for (const [item, l, yt] of rows) put(l, null, 0, 'Wikidata (' + String(item).split('/').pop() + ', ' + yt + ')', null)
  console.log('Wikidata', rows.length)
  const out = [...all.values()].sort((a, b) => b.subs - a.subs)
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(out.length, 'channels')
})()
