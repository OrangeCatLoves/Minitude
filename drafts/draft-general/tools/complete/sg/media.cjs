// "Name a Singapore newspaper, magazine, radio station or TV channel.": every article in Wikipedia's categories of Singapore's
// newspapers, magazines, news websites, radio stations and TV channels, current and defunct (one level of subcategories).
//   node media.cjs      writes list-build/complete/sg/more/media-cats.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/more/media-cats.json'
const ROOTS = ['Category:Newspapers published in Singapore', 'Category:Defunct newspapers published in Singapore', 'Category:Magazines published in Singapore',
  'Category:Defunct magazines published in Singapore', 'Category:Singaporean news websites', 'Category:Radio stations in Singapore', 'Category:Defunct radio stations in Singapore',
  'Category:Television channels and stations in Singapore', 'Category:Television stations in Singapore', 'Category:Defunct television channels in Singapore', 'Category:Mediacorp']
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function api(p) {
  for (let k = 0; ; k++) {
    await sleep(5000)
    try { const t = await (await fetch('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&' + new URLSearchParams(p), { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } })).text(); if (t.startsWith('{')) return JSON.parse(t); throw new Error(t.slice(0, 50)) }
    catch (e) { if (k > 10) throw e; console.error('  Wikipedia busy, waiting', 60 * (k + 1), 's'); await sleep(60000 * (k + 1)) }
  }
}
;(async () => {
  const pages = {}, seen = new Set(); const todo = ROOTS.map((c) => [c, 0])
  while (todo.length) {
    const [cat, d] = todo.shift(); if (seen.has(cat)) continue; seen.add(cat)
    let cont = {}
    do {
      const j = await api({ action: 'query', list: 'categorymembers', cmtitle: cat, cmlimit: 'max', cmtype: 'page|subcat', ...cont })
      for (const m of j.query?.categorymembers ?? []) {
        if (m.ns === 14) { if (d < 1 && !/(people|journalists|editors|presenters|programmes|programs|series|shows|films|albums|episodes|awards|executives|logos)/i.test(m.title)) todo.push([m.title, d + 1]) }
        else if (m.ns === 0) (pages[m.title] ??= []).push(cat.replace('Category:', ''))
      }
      cont = j.continue ? { cmcontinue: j.continue.cmcontinue } : null
    } while (cont)
    console.log(cat, Object.keys(pages).length)
  }
  fs.writeFileSync(OUT, JSON.stringify(pages, null, 1))
})()
