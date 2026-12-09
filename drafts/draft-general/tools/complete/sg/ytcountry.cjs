// The country on the about page of each channel in ytfinal.cjs's UNSURE list (and any KEEP handle not yet checked), saved into
// people/yt-discover.json so ytfinal.cjs can use it. Quicker than ytdiscover.cjs's check of every channel it saw.
//   node ytcountry.cjs
const fs = require('fs'), D = 'C:/Users/weibi/minitude/list-build/complete/sg/people/', CACHE = D + 'yt-discover.json'
const H = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+cb; SOCS=CAI' }
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const c = JSON.parse(fs.readFileSync(CACHE, 'utf8'))
const src = fs.readFileSync(__dirname + '/ytfinal.cjs', 'utf8')
const unsure = src.slice(src.indexOf('const UNSURE = `')).split('`')[1]
const handles = [...unsure.matchAll(/\|(@[^|\s]+)$/gm)].map((m) => m[1].toLowerCase())
;(async () => {
  for (const h of handles) {
    const x = Object.values(c.ch).find((v) => (v.handle ?? '').toLowerCase() === h)
    if (x && c.country[x.id] !== undefined) { console.log(h, '=', c.country[x.id] || '(none)'); continue }
    let t = null
    for (let k = 0; k < 4 && !t; k++) { try { const r = await (await fetch('https://www.youtube.com/' + h + '/about', { headers: H })).text(); if (r.includes('ytInitialData')) t = r; else await sleep(20000) } catch { await sleep(20000) } }
    const m = t && /"country":"([^"]+)"/.exec(t), k = t ? (m ? m[1] : '') : null
    if (x && k !== null) c.country[x.id] = k
    console.log(h, '->', k === null ? 'no page' : k || '(none)'); await sleep(2500)
  }
  fs.writeFileSync(CACHE, JSON.stringify(c))
})()
