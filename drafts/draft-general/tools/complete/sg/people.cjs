// Merges every source of Singaporean performers into one table, one row per person, with their roles (singer, actor, actress) and
// how well known they are (Wikipedia page views over the last 60 days, English and Chinese together).
//   node people.cjs      reads people/{wd,cats,cats-zh,starawards,listpages}.json; caches page views in people/views.json;
//                        writes people/people.json
const fs = require('fs')
const D = 'C:/Users/weibi/minitude/list-build/complete/sg/people/'
const J = (f) => JSON.parse(fs.readFileSync(D + f, 'utf8'))
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const UA = { 'User-Agent': 'list-build/1.0 (offline word-list builder)' }
async function get(url) { for (let k = 0; ; k++) { try { const r = await fetch(url, { headers: UA }); if (r.status === 404) return null; const t = await r.text(); if (t.startsWith('{')) return JSON.parse(t); throw new Error(t.slice(0, 60)) } catch (e) { if (k > 6) throw e; await sleep(15000 * (k + 1)) } } }
;(async () => {
  const P = new Map() // qid (or "en:Title") -> person
  const of = (id) => { if (!P.has(id)) P.set(id, { id, src: new Set(), role: new Set(), g: new Set() }); return P.get(id) }
  // Wikidata: occupation and cast
  for (const w of J('wd.json')) {
    if (!w.human) continue
    const x = of(w.id); Object.assign(x, { name: w.name, zh: w.zh, aliases: w.aliases, gender: w.gender, cit: w.cit, born: w.born, en: w.en, zhwiki: w.zhwiki, works: w.works })
    for (const o of w.occ) { if (o === 'actor') x.role.add('actor'); if (o === 'singer' || o === 'rapper') x.role.add('singer'); if (o === 'cast') x.role.add('cast'); x.src.add('Wikidata ' + o) }
  }
  // Wikipedia categories (English and Chinese)
  const SINGER_CAT = /singer|rapper|busker|musical theatre|mandopop|pop |歌手/i
  for (const [f, lang] of [['cats.json', 'en'], ['cats-zh.json', 'zh']]) {
    const c = J(f)
    for (const [kind, list] of Object.entries(c)) for (const p of list) {
      if (kind === 'youtuber') continue
      const x = of(p.qid ?? lang + ':' + p.title); x.src.add('Wikipedia ' + lang + ' ' + p.cat.replace('Category:', ''))
      if (lang === 'en') x.en = x.en ?? p.title; else x.zhwiki = x.zhwiki ?? p.title
      if (kind === 'actor') x.role.add('actor')
      if (kind === 'singer') x.role.add(SINGER_CAT.test(p.cat) ? 'singer' : 'musician')
      if (/actresses|女/.test(p.cat)) x.g.add('f'); if (/male actors|男/.test(p.cat)) x.g.add('m')
      x.cat = true
    }
  }
  for (const p of J('listpages.json').singer) { const x = of(p.qid ?? 'en:' + p.title); x.en = x.en ?? p.title; x.role.add('singer'); x.src.add('Wikipedia List of Singaporean singers'); x.cat = true }
  // Star Awards nominees: their Wikidata items first
  const sa = J('starawards.json'), titles = sa.map((s) => s.title), qid = {}
  for (let i = 0; i < titles.length; i += 50) {
    await sleep(2500); const j = await get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=' + encodeURIComponent(titles.slice(i, i + 50).join('|')))
    const back = {}; for (const r of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) back[r.to] = r.from
    for (const p of j.query?.pages ?? []) { let t = p.title; const seen = [t]; while (back[t]) { t = back[t]; seen.push(t) } for (const s of seen) qid[s] = p.missing ? null : { qid: p.pageprops?.wikibase_item ?? null, title: p.title } }
  }
  for (const s of sa) {
    const q = qid[s.title]; const x = of(q?.qid ?? 'en:' + (q?.title ?? s.title)); x.en = x.en ?? (q ? q.title : null); x.name = x.name ?? s.name
    x.role.add('actor'); for (const g of s.g) x.g.add(g); x.src.add('Star Awards'); x.star = s.awards; x.cat = true
  }
  // details for items not yet looked up
  const need = [...P.values()].filter((x) => /^Q\d+$/.test(x.id) && x.cit === undefined).map((x) => x.id)
  for (let i = 0; i < need.length; i += 50) {
    await sleep(500); const j = await get('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|aliases|claims|sitelinks&languages=en|zh|ms&sitefilter=enwiki|zhwiki&ids=' + need.slice(i, i + 50).join('|'))
    for (const [id, e] of Object.entries(j.entities ?? {})) {
      const x = P.get(id), c = e.claims ?? {}, val = (p) => (c[p] ?? []).map((v) => v.mainsnak?.datavalue?.value?.id).filter(Boolean)
      x.name = e.labels?.en?.value ?? x.name ?? e.labels?.ms?.value ?? null; x.zh = e.labels?.zh?.value ?? null; x.aliases = (e.aliases?.en ?? []).map((a) => a.value)
      x.gender = val('P21')[0] ?? null; x.cit = val('P27'); x.born = val('P19'); x.en = e.sitelinks?.enwiki?.title ?? x.en; x.zhwiki = e.sitelinks?.zhwiki?.title ?? x.zhwiki
      if (!val('P31').includes('Q5')) x.notHuman = true
      const occ = val('P106'); if (occ.some((o) => ['Q177220', 'Q2252262', 'Q488205', 'Q2643890', 'Q15981151'].includes(o))) x.role.add('singer') // singer, rapper, singer-songwriter, vocalist, jazz singer
      if (occ.some((o) => ['Q33999', 'Q10800557', 'Q10798782', 'Q2259451', 'Q2405480'].includes(o))) x.role.add('actor')
    }
  }
  if (P.size) console.log(P.size, 'people before filtering;', need.length, 'looked up')
  // page views, English and Chinese Wikipedia, December 2025 to November 2026
  const VF = D + 'views.json', views = fs.existsSync(VF) ? J('views.json') : {}
  // 50 pages a request, the last 60 days (prop=pageviews); one request every few seconds
  for (const w of ['en', 'zh']) {
    const todo = [...new Set([...P.values()].map((x) => (w === 'en' ? x.en : x.zhwiki)).filter((t) => t && views[w + ':' + t] === undefined))]
    for (let i = 0; i < todo.length; i += 50) {
      await sleep(3000)
      // the answer comes in parts (pvipcontinue): ask again until it is complete, adding each page's days
      const pv = {}, back = {}; let cont = {}, j
      do {
        j = await get('https://' + w + '.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageviews&pvipdays=60&titles=' + encodeURIComponent(todo.slice(i, i + 50).join('|')) + '&' + new URLSearchParams(cont))
        for (const r of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) back[r.to] = r.from
        for (const p of j.query?.pages ?? []) pv[p.title] = { ...(pv[p.title] ?? {}), ...Object.fromEntries(Object.entries(p.pageviews ?? {}).filter(([, x]) => x != null)) }
        cont = j.continue ?? null; if (cont) await sleep(1500)
      } while (cont)
      for (const p of Object.entries(pv).map(([title, pageviews]) => ({ title, pageviews }))) { const v = Object.values(p.pageviews ?? {}).reduce((s, x) => s + (x ?? 0), 0); let t = p.title; views[w + ':' + t] = v; while (back[t]) { t = back[t]; views[w + ':' + t] = v } }
      for (const t of todo.slice(i, i + 50)) if (views[w + ':' + t] === undefined) views[w + ':' + t] = 0
      console.log(' ', w, Math.min(i + 50, todo.length), 'of', todo.length)
    }
  }
  fs.writeFileSync(VF, JSON.stringify(views))
  const out = [...P.values()].map((x) => ({ id: x.id, name: x.name ?? (x.en ?? x.id.replace(/^\w+:/, '')).replace(/\s*\(.*\)$/, ''), zh: x.zh ?? null, aliases: x.aliases ?? [],
    gender: x.gender === 'Q6581097' ? 'm' : x.gender === 'Q6581072' ? 'f' : x.gender ? 'other' : null, g: [...x.g], role: [...x.role], cit: x.cit ?? [], born: x.born ?? [], works: x.works ?? 0,
    star: x.star ?? [], cat: !!x.cat, notHuman: !!x.notHuman, en: x.en ?? null, zhwiki: x.zhwiki ?? null,
    views: (x.en ? views['en:' + x.en] ?? 0 : 0) + (x.zhwiki ? views['zh:' + x.zhwiki] ?? 0 : 0), src: [...x.src] }))
  fs.writeFileSync(D + 'people.json', JSON.stringify(out, null, 1)); console.log(out.length, 'people written')
})().catch((e) => { console.error(e); process.exit(1) })
