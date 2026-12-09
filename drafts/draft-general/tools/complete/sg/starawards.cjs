// Every nominee of Mediacorp's Star Awards in the acting and popularity awards (1994 to the latest ceremony), from each award's Wikipedia
// page. The award says whether the person is an actor or an actress; for the awards open to both (Rising Star, Villain, Comedy) the gender
// comes from Wikidata later. Drama titles (in italics) are left out.
//   node starawards.cjs      writes list-build/complete/sg/people/starawards.json
const fs = require('fs')
const OUT = 'C:/Users/weibi/minitude/list-build/complete/sg/people/starawards.json'
const PAGES = { 'Star Awards for Best Actor': 'm', 'Star Awards for Best Actress': 'f', 'Star Awards for Best Supporting Actor': 'm', 'Star Awards for Best Supporting Actress': 'f',
  'Star Awards for Top 10 Most Popular Male Artistes': 'm', 'Star Awards for Top 10 Most Popular Female Artistes': 'f', 'Star Awards for Favourite Male Show Stealer': 'm', 'Star Awards for Favourite Female Show Stealer': 'f',
  'Star Awards for Best Rising Star': '?', 'Star Awards for Most Hated Villain': '?', 'Star Awards for Best Comedy Performer': '?', 'Star Awards for Favourite Onscreen Couple (Drama)': '?',
  'Star Awards for Best Evergreen Artiste': '?', 'Star Awards for All-Time Favourite Artiste': '?' }
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
;(async () => {
  const people = new Map()
  for (const [page, g] of Object.entries(PAGES)) {
    await sleep(4000)
    let j
    for (let k = 0; ; k++) {
      const t = await (await fetch('https://en.wikipedia.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&redirects=1&page=' + encodeURIComponent(page), { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } })).text()
      if (t.startsWith('{')) { j = JSON.parse(t); break }
      if (k > 8) throw new Error(t.slice(0, 80)); console.error('  Wikipedia busy, waiting', 30 * (k + 1), 's'); await sleep(30000 * (k + 1))
    }
    let w = j.parse?.wikitext; if (!w) { console.log('MISSING', page); continue }
    w = w.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').replace(/''+\s*\[\[[^\]]*\]\][^'\n]*''+/g, '').replace(/''[^'\n]+''/g, '') // drop refs and italic titles
    const tables = w.slice(w.search(/\{\|/)) // the nominee tables, not the lead
    let n = 0
    for (const m of tables.matchAll(/\[\[([^\]|#]+)(?:\|([^\]]+))?\]\]/g)) {
      const target = m[1].trim(), shown = (m[2] ?? m[1]).trim()
      if (/^(File|Image|Category|Star Awards|List of|Mediacorp|Channel|Singapore|\d{4})/i.test(target) || /\d{4}|award|series|season|drama/i.test(target) || shown.split(' ').length > 4) continue
      const o = people.get(target) ?? { title: target, name: shown.replace(/\s*\(.*\)$/, ''), g: new Set(), awards: new Set() }; o.awards.add(page.replace('Star Awards for ', '')); if (g !== '?') o.g.add(g); people.set(target, o); n++
    }
    console.log(String(n).padStart(4), page)
  }
  const out = [...people.values()].map((o) => ({ ...o, g: [...o.g], awards: [...o.awards] }))
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(out.length, 'people; both genders?', out.filter((o) => o.g.length > 1).map((o) => o.name).join(', '))
})()
