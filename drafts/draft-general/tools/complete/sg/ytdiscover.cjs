// Finds Singapore YouTube channels by searching YouTube's channel results on many Singapore topics, then reads each channel's own
// "about" page for its country and subscribers. Also re-asks YouTube for the creators whose first lookup came back empty, and looks up
// the names in people/yt-extra-names.txt (creators named by Favikon, Feedspot, Digitrio, Guidesify, TheSmartLocal, RICE, HypeAuditor).
//   node ytdiscover.cjs      caches list-build/complete/sg/people/yt-discover.json; writes people/yt-sg-channels.json
//                            (every channel whose country is Singapore, with subscribers, handle and description)
const fs = require('fs')
const D = 'C:/Users/weibi/minitude/list-build/complete/sg/people/'
const CACHE = D + 'yt-discover.json'
const H = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+cb; SOCS=CAI' }
const QUERIES = `Singapore vlog|Singaporean vlogger|Singapore YouTuber|Singaporean YouTuber|Singapore comedy|Singapore sketch comedy|Singlish|Singapore food review|Singapore hawker food|Singapore family vlog|Singapore mum vlog|Singapore dad vlog|Singapore couple vlog|Singapore travel vlog|Singapore gaming|Singapore Mobile Legends|Singapore Minecraft|Singapore streamer|Singapore makeup|Singapore beauty|Singapore fashion|Singapore fitness|Singapore finance|Singapore investing|Singapore property|Singapore car review|Singapore tech review|Singapore cooking|Singapore baking|Singapore horror stories|Singapore urban legends|Singapore prank|Singapore challenge|Singapore ASMR|Singapore cover song|Singapore dance|Singapore NS vlog|Singapore army life|Singapore student vlog|Singapore university life|Singapore podcast|Singapore street interview|Singapore reaction|Singapore anime|Singapore cosplay|Singapore pets|Singapore cat|Singapore DIY|Singapore renovation|Singapore education|PSLE|Singapore tuition|Singapore doctor|Singapore lawyer|Singapore history|Singapore documentary|Singapore mukbang|Singapore magic|Singapore cycling|Singapore running|Singapore football|Singapore badminton|Singapore wedding|vlog Singapura|Melayu Singapura|Singapore Tamil|新加坡 vlog|新加坡 YouTuber|新加坡 美食|新加坡 搞笑|Singapore kids|Singapore toys|Singapore unboxing|Singapore skit|Singapore short film|Singapore stand-up comedy|Singapore MRT|Singapore aviation|Singapore photography|Singapore relationship advice|Singapore entrepreneur|Singapore crypto|Singapore Pokemon|Singapore Lego|Singapore piano|Singapore guitar|Singapore shorts|Singapore day in the life|Singapore HDB|Singapore BTO|Singapore expat|living in Singapore|Singapore motivation|Singapore spiritual|Singapore tarot|Singapore nails|Singapore hair|Singapore skincare|Singapore haul|Singapore thrift|Singapore drag|Singapore LGBT|Singapore stocks|Singapore insurance|Singapore career|Singapore coding|Singapore science|Singapore storytelling|Singapore rap|Singapore singer songwriter|Singapore Valorant|Singapore Roblox|Singapore Genshin|Singapore fishing|Singapore nature|Singapore hiking|Singapore car spotting|Singapore bus|Singapore food hunt|Singapore cafe hopping|Singapore street food|Singapore home cooking|Singapore nyonya|Singapore Malay food|Singapore Indian food`.split('|')
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function page(url) {
  for (let k = 0; ; k++) {
    try { const t = await (await fetch(url, { headers: H })).text(); if (t.includes('ytInitialData')) return t; throw new Error('no data') }
    catch (e) { if (k >= 5) return null; console.error('  YouTube refused, waiting', 30 * (k + 1), 's'); await sleep(30000 * (k + 1)) }
  }
}
const num = (s) => { const m = /([\d.,]+)\s*([KMB]?)\s*subscriber/i.exec(s ?? ''); return m ? Math.round(parseFloat(m[1].replace(/,/g, '')) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] ?? 1)) : 0 }
async function search(q) {
  const t = await page('https://www.youtube.com/results?sp=EgIQAg%253D%253D&search_query=' + encodeURIComponent(q)); if (!t) return []
  const i = t.indexOf('var ytInitialData = '), j = t.indexOf(';</script>', i); let d; try { d = JSON.parse(t.slice(i + 20, j)) } catch { return [] }
  const out = []; (function walk(o) { if (!o || typeof o !== 'object') return; if (o.channelRenderer) { out.push(o.channelRenderer); return } for (const k in o) walk(o[k]) })(d)
  return out.map((c) => ({ id: c.channelId, title: c.title?.simpleText ?? '', handle: c.subscriberCountText?.simpleText ?? '', subs: num(c.videoCountText?.simpleText) || num(c.subscriberCountText?.simpleText), desc: (c.descriptionSnippet?.runs ?? []).map((x) => x.text).join('').slice(0, 200) }))
}
async function country(id) { const t = await page('https://www.youtube.com/channel/' + id + '/about'); if (!t) return null; const m = /"country":"([^"]+)"/.exec(t); return m ? m[1] : '' }
;(async () => {
  const c = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : { q: {}, ch: {}, country: {} }
  const save = () => fs.writeFileSync(CACHE, JSON.stringify(c))
  // 1. the creators whose first lookup was empty, asked again
  const first = JSON.parse(fs.readFileSync(D + 'yt-channels.json', 'utf8'))
  const extra = fs.existsSync(D + 'yt-extra-names.txt') ? fs.readFileSync(D + 'yt-extra-names.txt', 'utf8').split('\n').map((x) => x.trim()).filter(Boolean) : []
  const qs = [...QUERIES, ...Object.entries(first).filter(([, v]) => !v.length).map(([k]) => k), ...extra]
  let n = 0
  for (const q of qs) {
    if (c.q[q]) continue
    const r = await search(q); c.q[q] = r.map((x) => x.id); for (const x of r) c.ch[x.id] = { ...x, from: [...new Set([...(c.ch[x.id]?.from ?? []), q])] }
    if (++n % 10 === 0) { save(); console.log(' ', n, 'searches,', Object.keys(c.ch).length, 'channels') }
    await sleep(3500)
  }
  save()
  // 2. the country of every channel with 5,000 subscribers or more
  const todo = Object.values(c.ch).filter((x) => x.subs >= 5000 && c.country[x.id] === undefined)
  console.log(todo.length, 'channels to check')
  n = 0
  for (const x of todo) { const k = await country(x.id); if (k !== null) c.country[x.id] = k; if (++n % 25 === 0) { save(); console.log(' ', n, 'checked') } await sleep(2500) }
  save()
  const sg = Object.values(c.ch).filter((x) => c.country[x.id] === 'Singapore').sort((a, b) => b.subs - a.subs)
  fs.writeFileSync(D + 'yt-sg-channels.json', JSON.stringify(sg, null, 1))
  console.log(sg.length, 'Singapore channels with 5,000+ subscribers')
})()
