// People linked from Wikipedia's "List of Singaporean singers" and the entertainment sections of "List of Singaporeans", with their
// Wikidata items.   node listpages.cjs   writes list-build/complete/sg/people/listpages.json { singer: [...], entertainer: [...] }
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/people/listpages.json'
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const api = async (p) => { for (let k = 0; ; k++) { await sleep(3000); const t = await (await fetch('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&redirects=1&' + new URLSearchParams(p), { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } })).text(); if (t.startsWith('{')) return JSON.parse(t); if (k > 6) throw new Error(t.slice(0, 80)); await sleep(20000 * (k + 1)) } }
const links = (w) => [...w.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim()).filter((t) => !/^(File|Image|Category|List of|Template|Wikipedia):/i.test(t))
;(async () => {
  const out = {}
  const s = (await api({ action: 'parse', page: 'List of Singaporean singers', prop: 'wikitext' })).parse.wikitext
  out.singer = links(s.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, ''))
  const w = (await api({ action: 'parse', page: 'List of Singaporeans', prop: 'wikitext' })).parse.wikitext
  const parts = w.split(/\n==+\s*/).filter((p) => /^(Entertain|Arts|Film|Music|Media|Television|Actor|Singer|Performing)/i.test(p))
  console.log('sections:', parts.map((p) => p.split('\n')[0]).join(' / '))
  out.entertainer = links(parts.join('\n').replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, ''))
  for (const k of Object.keys(out)) {
    const titles = [...new Set(out[k])], items = {}
    for (let i = 0; i < titles.length; i += 50) { const j = await api({ action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', titles: titles.slice(i, i + 50).join('|') }); const red = {}; for (const r of j.query?.redirects ?? []) red[r.to] = r.from; for (const p of j.query?.pages ?? []) if (!p.missing) items[p.title] = p.pageprops?.wikibase_item ?? null }
    out[k] = Object.entries(items).map(([title, qid]) => ({ title, qid })); console.log(k, out[k].length)
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1))
})()
