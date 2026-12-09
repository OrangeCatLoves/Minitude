// Singaporean YouTubers: every person, duo or group that a Singapore source names as a YouTuber or online creator, looked up on YouTube.
// A name counts only if YouTube has a channel under that name, and the channel's subscribers are its rarity.
//   node youtubers.cjs      reads ext/sg-creators.json, people/cats.json, people/cats-zh.json, people/wd.json and the hand list below;
//                           caches YouTube in list-build/complete/sg/people/yt-channels.json; writes people/yt-candidates.json
const fs = require('fs')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/'
const CACHE = DIR + 'people/yt-channels.json'
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')
// creator channels I know are Singaporean, that the sources above may miss ("name|other name|search words")
const HAND = `
Night Owl Cinematics|NOC|NOC Night Owl Cinematics
Wah!Banana|Wah Banana
Ministry of Funny
Clicknetwork
SGAG
TheSmartLocal|TSL
Tiffwithmi|TiffwithMi|Tiffanie and Michy Lim
Sherrin and Yixi|Sherrinandyixi
Ghib Ojisan
Zermatt Neo
Doctor Tristan Peh|Dr Tristan Peh|Tristan Peh
Rayner Teo
Loi Liang Yang
Sneaky Sushii
mrbrown|Mr Brown|mrbrownshow
Munah and Hirzi|MunahHirziOfficial|Munah & Hirzi
Preetipls
Xiaxue
Dee Kosh
Aiken Chia
Annette Lee
Steven Lim
Tosh Rock|Tosh Zhang
Peggie Neo
Jianhao Tan|JianHao Tan
Naomi Neo
Ryan Tan
Sylvia Chan
The Woke Salaryman
Our Grandfather Story
Jaze Phua
Zaki Hussain
Luqmanshii|Luqmaan
Lukeychan|Luke Chan
IreneDAO|Irene Zhao
Eden Ang
Mongchin Yeoh|Mongabong
Melissa Koh
Debbie Soon
Dong ASMR
Trevor Tham
Brenda Tan
Yeo Tze Hern
Umehara Keiji
Supercatkei
Dr Wealth
`
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function channels(q) {
  let t
  for (let k = 0; ; k++) {
    try { t = await (await fetch('https://www.youtube.com/results?sp=EgIQAg%253D%253D&search_query=' + encodeURIComponent(q), { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+cb; SOCS=CAI' } })).text(); if (t.includes('var ytInitialData = ')) break; throw new Error('no data') }
    catch (e) { if (k >= 4) throw e; console.error('  YouTube refused, waiting', 30 * (k + 1), 's'); await sleep(30000 * (k + 1)) }
  }
  const i = t.indexOf('var ytInitialData = '), j = t.indexOf(';</script>', i), d = JSON.parse(t.slice(i + 20, j)), out = []
  ;(function walk(o) { if (!o || typeof o !== 'object') return; if (o.channelRenderer) { out.push(o.channelRenderer); return } for (const k in o) walk(o[k]) })(d)
  const num = (s) => { const m = /([\d.]+)\s*([KMB]?)\s*subscriber/i.exec(s ?? ''); return m ? Math.round(parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] ?? 1)) : 0 }
  return out.slice(0, 6).map((c) => ({ id: c.channelId, title: c.title?.simpleText ?? '', handle: c.subscriberCountText?.simpleText ?? '', subs: num(c.videoCountText?.simpleText) || num(c.subscriberCountText?.simpleText), desc: (c.descriptionSnippet?.runs ?? []).map((x) => x.text).join('').slice(0, 160) }))
}
;(async () => {
  const cand = new Map()
  const put = (name, aliases, src) => { name = name.replace(/\s*\((Singapore|Singaporean)[^)]*\)$/i, '').trim(); const k = key(name); if (!k) return; const o = cand.get(k) ?? { name, aliases: new Set(), src: new Set() }; for (const a of aliases) if (a && key(a) !== k) o.aliases.add(a.replace(/\s*\(.*\)$/, '').trim()); o.src.add(src); cand.set(k, o) }
  for (const line of HAND.trim().split('\n')) { const [n, ...a] = line.split('|').map((s) => s.trim()); put(n, a, 'hand list') }
  for (const c of JSON.parse(fs.readFileSync(DIR + 'ext/sg-creators.json', 'utf8'))) put(c.name, c.aliases ?? [], c.src)
  for (const f of ['cats.json', 'cats-zh.json']) { const c = JSON.parse(fs.readFileSync(DIR + 'people/' + f, 'utf8')); for (const p of c.youtuber ?? []) if (!/[\u4e00-\u9fff]/.test(p.title)) put(p.title.replace(/\s*\(.*\)$/, ''), [], 'Wikipedia ' + p.cat) }
  if (fs.existsSync(DIR + 'people/wd.json')) for (const p of JSON.parse(fs.readFileSync(DIR + 'people/wd.json', 'utf8'))) if (p.name && p.occ.some((o) => /youtuber|influencer|vlogger|streamer|tiktoker/.test(o))) put(p.name, p.aliases ?? [], 'Wikidata')
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {}
  let n = 0
  for (const o of cand.values()) {
    if (cache[o.name]) continue
    cache[o.name] = await channels(o.name); n++
    if (n % 10 === 0) { fs.writeFileSync(CACHE, JSON.stringify(cache)); console.log(' ', n, 'looked up') }
    await sleep(3000)
  }
  fs.writeFileSync(CACHE, JSON.stringify(cache))
  const out = []
  for (const o of cand.values()) {
    const names = [o.name, ...o.aliases].map(key)
    const hit = (cache[o.name] ?? []).filter((c) => names.some((k) => k.length >= 3 && (key(c.title).includes(k) || k.includes(key(c.title)) || key(c.handle).includes(k)))).sort((a, b) => b.subs - a.subs)[0]
    out.push({ name: o.name, aliases: [...o.aliases], src: [...o.src].join(', '), channel: hit?.title ?? null, handle: hit?.handle ?? null, subs: hit?.subs ?? 0, desc: hit?.desc ?? '' })
  }
  out.sort((a, b) => b.subs - a.subs)
  fs.writeFileSync(DIR + 'people/yt-candidates.json', JSON.stringify(out, null, 1))
  for (const o of out) console.log(String(o.subs).padStart(9), o.name.padEnd(32).slice(0, 32), '|', (o.channel ?? '-').slice(0, 30).padEnd(30), '|', o.src.slice(0, 40))
})()
