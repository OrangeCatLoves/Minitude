// Wikipedia's category trees of Singaporean actors, singers and YouTubers: every article in them (to depth 4), with its Wikidata item.
//   node cats.cjs      writes list-build/complete/sg/people/cats.json
const fs = require('fs')
const ZH = process.argv[2] === 'zh', HOST = ZH ? 'zh.wikipedia.org' : 'en.wikipedia.org'
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/people/cats' + (ZH ? '-zh' : '') + '.json'
const ROOTS = ZH ? { actor: ['Category:新加坡演員'], singer: ['Category:新加坡歌手'], youtuber: ['Category:新加坡YouTuber'] } : { actor: ['Category:Singaporean actors', 'Category:Singaporean male actors', 'Category:Singaporean actresses'], singer: ['Category:Singaporean singers', 'Category:Singaporean musicians'],
  youtuber: ['Category:Singaporean YouTubers', 'Category:Singaporean Internet celebrities', 'Category:Singaporean social media influencers'] }
const NOT_CAT = /(bands|groups|albums|songs|discograph|orchestras|composers?|conductors|pianists|violinists|guitarists|drummers|record producers|musical groups|works|films|television series|by medium$|lgbt|sportspeople|色情|模板|團體|团体|樂團|乐团|組合)/i
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const api = async (p) => {
  for (let k = 0; ; k++) {
    await sleep(700)
    try { const r = await fetch('https://' + HOST + '/w/api.php?format=json&formatversion=2&maxlag=5&' + new URLSearchParams(p), { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } }); const t = await r.text(); if (t.startsWith('{')) return JSON.parse(t); throw new Error(t.slice(0, 80)) }
    catch (e) { if (k > 8) throw e; console.error('  Wikipedia busy, waiting', 20 * (k + 1), 's'); await sleep(20000 * (k + 1)) }
  }
}
;(async () => {
  const out = {}
  for (const [kind, roots] of Object.entries(ROOTS)) {
    const seen = new Set(), pages = new Map(); let frontier = roots.map((c) => [c, 0])
    while (frontier.length) {
      const [cat, d] = frontier.shift(); if (seen.has(cat)) continue; seen.add(cat)
      let cont = {}
      do {
        const j = await api({ action: 'query', list: 'categorymembers', cmtitle: cat, cmlimit: 'max', cmtype: 'page|subcat', ...cont })
        for (const m of j.query?.categorymembers ?? []) {
          if (m.ns === 14) { if (d < 4 && !NOT_CAT.test(m.title)) frontier.push([m.title, d + 1]) } else if (m.ns === 0) { if (!pages.has(m.title)) pages.set(m.title, cat) }
        }
        cont = j.continue ? { cmcontinue: j.continue.cmcontinue } : null
      } while (cont)
    }
    // Wikidata item of each page
    const titles = [...pages.keys()], items = {}
    for (let i = 0; i < titles.length; i += 50) {
      const j = await api({ action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', titles: titles.slice(i, i + 50).join('|') })
      for (const p of j.query?.pages ?? []) items[p.title] = p.pageprops?.wikibase_item ?? null
    }
    out[kind] = titles.map((t) => ({ title: t, qid: items[t] ?? null, cat: pages.get(t) }))
    console.log(kind, seen.size, 'categories,', titles.length, 'articles')
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
})()
