// "Name a member of parliament (Singapore)": every Member of Parliament of Singapore, 1st (1965) to 15th (2025) Parliament, elected,
// non-constituency and nominated, from the member sections of Wikipedia's page of each Parliament (and the separate member lists of the
// 12th and 13th), and Wikipedia's list of Nominated Members of Parliament. Only people (Wikidata: human) are kept.
// Rarity: English and Chinese Wikipedia readers over the last 60 days (one request every few seconds, 50 pages each, all parts).
//   node mps.cjs      writes list-build/complete/sg/people/mp-wiki.json [{ name, aliases, sig, parliaments, views }]; then node mpmerge.cjs
const fs = require('fs')
const D = 'C:/Users/weibi/minitude/list-build/complete/sg/'
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const UA = { 'User-Agent': 'list-build/1.0 (offline word-list builder)' }
const api = async (host, p) => { for (let k = 0; ; k++) { await sleep(3000); const t = await (await fetch('https://' + host + '/w/api.php?format=json&formatversion=2&' + (host.includes('wikipedia') ? 'redirects=1&' : '') + new URLSearchParams(p), { headers: UA })).text(); if (t.startsWith('{')) return JSON.parse(t); if (k > 6) throw new Error(t.slice(0, 80)); await sleep(20000 * (k + 1)) } }
const wp = (p) => api('en.wikipedia.org', p)
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th', '13th', '14th', '15th']
const PAGES = [...ORD.map((o) => [o + ' Parliament of Singapore', o]), ['List of members of the 12th Parliament of Singapore', '12th'], ['List of members of the 13th Parliament of Singapore', '13th'], ['Nominated Member of Parliament', 'NMP']]
const links = (w) => [...w.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim()).filter((t) => !/^(File|Image|Category|List of|Template|Wikipedia):/i.test(t))
;(async () => {
  const seen = new Map() // title -> Set of parliaments
  for (const [page, tag] of PAGES) {
    let w; try { w = (await wp({ action: 'parse', page, prop: 'wikitext' })).parse.wikitext } catch (e) { console.log('  no page', page); continue }
    // the members part: sections named "Members", "List of members", "Composition" ...; a list page is all members
    const parts = w.split(/\n(?===+[^=])/), keep = /^List of members/.test(page) ? parts : parts.filter((p) => /^==+\s*(members|list of (members|nominated)|composition|nominated members|non-constituency|elected members|current members|ncmps?|nmps?)/i.test(p))
    const found = links((keep.length ? keep : parts).join('\n'))
    for (const t of found) { if (!seen.has(t)) seen.set(t, new Set()); seen.get(t).add(tag) }
    console.log(page, keep.length ? keep.map((p) => p.split('\n')[0].replace(/=/g, '').trim()).join(' / ') : '(whole page)', found.length)
  }
  // to Wikidata items; keep humans; names in English and other forms
  const titles = [...seen.keys()], items = new Map()
  for (let i = 0; i < titles.length; i += 50) {
    const j = await wp({ action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', titles: titles.slice(i, i + 50).join('|') })
    const back = {}; for (const r of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) back[r.to] = [...(back[r.to] ?? []), r.from]
    for (const p of j.query?.pages ?? []) { if (p.missing || !p.pageprops?.wikibase_item) continue; const from = [p.title, ...(back[p.title] ?? []).flatMap((f) => [f, ...(back[f] ?? [])])]; const tags = new Set(from.flatMap((f) => [...(seen.get(f) ?? [])])); const q = p.pageprops.wikibase_item; const o = items.get(q) ?? { q, title: p.title, tags: new Set() }; for (const t of tags) o.tags.add(t); items.set(q, o) }
  }
  const qs = [...items.keys()], ent = {}
  for (let i = 0; i < qs.length; i += 50) { const j = await api('www.wikidata.org', { action: 'wbgetentities', ids: qs.slice(i, i + 50).join('|'), props: 'claims|labels|aliases|sitelinks', languages: 'en', sitefilter: 'enwiki|zhwiki' }); Object.assign(ent, j.entities ?? {}) }
  const people = [...items.values()].filter((o) => (ent[o.q]?.claims?.P31 ?? []).some((c) => c.mainsnak?.datavalue?.value?.id === 'Q5'))
  console.log(items.size, 'linked items,', people.length, 'people')
  // readers, last 60 days, English and Chinese Wikipedia
  const views = {}
  for (const [w, key] of [['en', 'enwiki'], ['zh', 'zhwiki']]) {
    const todo = people.map((o) => ent[o.q]?.sitelinks?.[key]?.title).filter(Boolean)
    for (let i = 0; i < todo.length; i += 50) {
      let cont = {}
      for (;;) {
        const j = await api(w + '.wikipedia.org', { action: 'query', prop: 'pageviews', pvipdays: 60, titles: todo.slice(i, i + 50).join('|'), ...cont })
        for (const p of j.query?.pages ?? []) views[w + ':' + p.title] = (views[w + ':' + p.title] ?? 0) + Object.values(p.pageviews ?? {}).reduce((s, x) => s + (x ?? 0), 0)
        if (!j.continue) break; cont = j.continue
      }
    }
  }
  const out = people.map((o) => {
    const e = ent[o.q], name = o.title.replace(/\s*\(.*?\)$/, '')
    const v = (views['en:' + e.sitelinks?.enwiki?.title] ?? 0) + (views['zh:' + e.sitelinks?.zhwiki?.title] ?? 0)
    return { name, aliases: [...new Set([e.labels?.en?.value ?? '', ...(e.aliases?.en ?? []).map((a) => a.value)])].filter((a) => a && a !== name), sig: v, views: v, parliaments: [...o.tags].sort() }
  }).sort((a, b) => b.sig - a.sig)
  fs.writeFileSync(D + 'people/mp-wiki.json', JSON.stringify(out, null, 1))
  console.log(out.length, 'MPs'); console.log(out.slice(0, 40).map((x) => x.name + ' ' + x.views).join(', ')); console.log('...', out.slice(-30).map((x) => x.name + ' ' + x.views).join(', '))
})()
