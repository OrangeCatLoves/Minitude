// "Name a Singapore Member of Parliament": Parliament of Singapore's own "List of MPs by Parliament" (every member of the 1st to 15th
// Parliament, elected, NCMP and NMP; saved from parliament.gov.sg/history/list-of-mps-by-parliament into more/mps-by-parliament.html)
// decides WHO counts; Wikipedia (people/mp-wiki.json from mps.cjs) gives the usual name and the readers that set the rarity.
// The official names come as "Yeo Yong-Boon, George" and "Chen Seow Phun, John, Dr": both orders are kept as other names.
// A member with no Wikipedia article is kept with no readers (Mythic). A Wikipedia name that matches no official member is left out.
//   node mpmerge.cjs     writes ext/sg-mp.json and people/mp-merge.txt (how each was matched)
const fs = require('fs')
const D = 'C:/Users/weibi/minitude/list-build/complete/sg/'
const h = fs.readFileSync(D + 'more/mps-by-parliament.html', 'utf8').replace(/\\"/g, '"')
const officialAll = [...new Set([...h.matchAll(/"full_name":"([^"]+)"/g)].map((m) => m[1].replace(/&#x27;/g, "'").replace(/\\u0027/g, "'")))]
// official name -> Wikipedia name, where the two are written differently ("Mrs Devan Nair" is his wife, not him)
const MANUAL = { 'A. Rahim Ishak': 'Abdul Rahim Ishak', 'Mrs Devan Nair': 'Avadai Dhanam Lakshimi', 'Seet Ai Mei, Dr': 'Seet Ai Mee', 'Zulkifli Bin Mohamed': 'Zulkifli bin Mohammed', 'Sia Kah Hui': 'Lawrence Sia' }
const official = [...new Map(officialAll.map((n) => [n.replace(/\s*\(.*?\)\s*/g, ' ').trim(), n])).values()] // one entry per person ("(Resigned ...)" repeats)
const wiki = JSON.parse(fs.readFileSync(D + 'people/mp-wiki.json', 'utf8'))
const loose = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(dr|mrs|mr|madam|bin|binte|bte|b|s\/o|d\/o)\b\.?/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
const toks = (s) => new Set(loose(s).split(' ').filter((t) => t.length > 1))
// the forms of an official name: as written, without "(Resigned ...)" and ", Dr", and "Given Surname" for "Surname Given, Western"
const forms = (raw) => {
  const base = raw.replace(/\s*\(.*?\)\s*/g, ' ').replace(/,\s*(Dr|Assoc Prof|Prof|Mr)\.?\s*$/i, '').replace(/^(Dr|Mr)\.?\s+/i, '').trim() // "Mrs Devan Nair" stays whole
  const out = [base]
  const m = /^([^,]+),\s*([^,]+)$/.exec(base)
  if (m) { const [, a, b] = m; out.push(`${b} ${a}`); const sur = a.split(/\s+/)[0]; if (/^[A-Z][a-z]/.test(b) && !/\./.test(b)) out.push(`${b} ${sur}`); if (/\./.test(b)) out.push(`${b.replace(/\.(?=\S)/g, '. ')} ${a}`) }
  return [...new Set(out.map((x) => x.replace(/\s+/g, ' ').trim()))]
}
const log = [], used = new Set(), out = []
for (const raw of official) {
  const fs_ = forms(raw), ts = toks(fs_[0])
  // 1. the same name, any form; 2. every word of a Wikipedia name (2 words or more) in the official name, and only one such
  let w = MANUAL[raw] ? wiki.find((x) => x.name === MANUAL[raw]) : wiki.find((x) => [x.name, ...x.aliases].some((n) => fs_.some((f) => loose(f) === loose(n))))
  let how = MANUAL[raw] ? 'by hand' : 'same name'
  if (!w) { const c = wiki.filter((x) => [x.name, ...x.aliases].some((n) => { const t = toks(n); return t.size >= 2 && [...t].every((y) => ts.has(y)) })); if (c.length === 1) { w = c[0]; how = 'words of ' + w.name } else if (c.length > 1) how = 'several: ' + c.map((x) => x.name).join(' / ') }
  if (w && used.has(w.name)) { how = 'already used by another: ' + w.name; w = null }
  if (w) used.add(w.name)
  // the shown name: Wikipedia's, or the one of its names that matches the official one (Wikidata's label can read "Kuan Yew Lee")
  const name = w ? ([w.name, ...w.aliases].find((n) => fs_.some((f) => loose(f) === loose(n))) ?? w.name) : fs_.at(-1).includes(',') ? fs_[0] : fs_.length > 1 ? fs_[1] : fs_[0]
  if (w && name !== w.name) w.aliases.push(w.name)
  out.push({ name, aliases: [...new Set([...(w?.aliases ?? []), ...fs_])].filter((a) => a && a !== name), sig: w ? w.views : 0, views: w?.views ?? 0, official: raw })
  log.push(`${w ? 'W' : '-'} ${raw}  ->  ${name}  (${w ? how : how === 'same name' ? 'no Wikipedia article' : how})`)
}
for (const x of wiki) if (!used.has(x.name)) log.push(`LEFT OUT (Wikipedia only): ${x.name} ${x.views} [${x.parliaments.join(',')}]`)
// members the Parliament pages did not link: look their names up on English Wikipedia directly; a page counts only if its short
// description names Singapore (so "Peter Chen" is not some other Peter Chen)
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const api = async (p) => { for (let k = 0; ; k++) { await sleep(3000); let t = ''; try { t = await (await fetch('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&redirects=1&' + new URLSearchParams(p), { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } })).text() } catch (e) { t = String(e.cause?.code ?? e.message) } if (t.startsWith('{')) return JSON.parse(t); if (k > 6) throw new Error(t.slice(0, 80)); await sleep(20000 * (k + 1)) } }
;(async () => {
  const todo = out.filter((x) => !x.views), titleOf = new Map()
  for (const x of todo) for (const n of [x.name, ...x.aliases]) if (!n.includes(',')) titleOf.set(n, x)
  const titles = [...titleOf.keys()]
  for (let i = 0; i < titles.length; i += 50) {
    let cont = {}; const back = {}, seen = {}
    for (;;) {
      const j = await api({ action: 'query', prop: 'pageviews|description', pvipdays: 60, titles: titles.slice(i, i + 50).join('|'), ...cont })
      for (const r of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) back[r.to] = [...(back[r.to] ?? []), r.from]
      for (const p of j.query?.pages ?? []) { if (p.missing) continue; const s = seen[p.title] ?? (seen[p.title] = { v: 0, d: p.description ?? '' }); s.v += Object.values(p.pageviews ?? {}).reduce((a, b) => a + (b ?? 0), 0); if (p.description) s.d = p.description }
      if (!j.continue) break; cont = j.continue
    }
    for (const [t, { v, d }] of Object.entries(seen)) {
      if (!/Singapor/i.test(d)) continue
      const from = [t, ...(back[t] ?? []).flatMap((f) => [f, ...(back[f] ?? [])])]
      for (const f of from) { const x = titleOf.get(f); if (x && v > x.views) { x.views = x.sig = v; if (t !== x.name && !x.aliases.includes(t)) x.aliases.push(t); x.page = t } }
    }
  }
  for (const x of todo) if (x.views) log.push(`+ ${x.official}  ->  Wikipedia "${x.page}" ${x.views}`)
  // rarity: the average of two ranks, Wikipedia readers (60 days, which favour whoever is in the news) and the number of sessions of
  // Parliament the member sat in (official list; Lee Kuan Yew 23, a first-term MP 1)
  const sessions = {}; for (const m of h.matchAll(/"full_name":"([^"]+)"[^[]*?"parliament_session":\[([^\]]*)\]/g)) sessions[m[1]] = (m[2].match(/parliament_sessions_id/g) ?? []).length
  for (const x of out) x.sessions = sessions[x.official] ?? 1
  const rank = (k) => { const r = new Map(); [...out].sort((a, b) => b[k] - a[k]).forEach((x, i) => r.set(x, i)); return r }
  const rv = rank('views'), rs = rank('sessions')
  for (const x of out) x.sig = Math.round((2000 - (rv.get(x) + rs.get(x)) / 2) * 1e6) + x.views
  out.sort((a, b) => b.sig - a.sig)
  fs.writeFileSync(D + 'ext/sg-mp.json', JSON.stringify(out, null, 1)); fs.writeFileSync(D + 'people/mp-merge.txt', log.join('\n'))
  console.log(official.length, 'official members,', out.filter((x) => x.views).length, 'with Wikipedia readers,', log.filter((l) => l.startsWith('LEFT')).length, 'Wikipedia names left out')
})()
