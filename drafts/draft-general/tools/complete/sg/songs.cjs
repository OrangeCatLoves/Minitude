// National Day and patriotic songs: every National Day Parade theme song 1984-2026 (Wikipedia "List of Singaporean patriotic songs" and
// Infopedia "National Day songs"), the national anthem, the songs the National Arts Council named national, community and millennium songs,
// and the patriotic songs of the 1988 Sing Singapore songbook and of the 1960s-70s named in BiblioAsia (Apr-Jun 2025, "The Search for Home").
// Rarity = how often each is played: the views of the YouTube videos (first page of results) whose title names the song and Singapore,
// National Day or NDP. Asked once, saved
// in list-build/complete/sg/songs-youtube.json; delete that file to ask again.
//   node songs.cjs      writes list-build/complete/sg/ext/sg-ndp-song.json
const fs = require('fs'), path = require('path')
const SG = 'C:/Users/weibi/minitude/list-build/complete/sg'
const CACHE = path.join(SG, 'songs-youtube.json')

// [title, year or '', what it is, other names, words a video title may use instead of the title (for songs not titled in English letters)]
const SONGS = [
  ['Stand Up for Singapore', 1984, 'NDP theme song 1984-85; national song'], ['Count On Me, Singapore', 1986, 'NDP theme song 1986 and 1996; national song', ['Count On Me Singapore']],
  ['We Are Singapore', 1987, 'NDP theme song 1987-88 and 2018; national song'], ['Five Stars Arising', 1969, 'NDP theme song 1989; community song'],
  ['One People, One Nation, One Singapore', 1990, 'NDP theme song 1990; national song', ['One People One Nation One Singapore', 'One People One Nation']],
  ["It's the Little Things", 1991, 'NDP theme song 1991; community song'], ['My People, My Home', 1995, 'NDP theme song 1995; National Day ceremony song', ['My People My Home']],
  ['Singapore Town', 1967, 'NDP theme song 1997; community song'], ['Home', 1998, 'NDP theme song 1998 and 2004 (Kit Chan)', [], 'Kit Chan'], ['City for the World', 1998, 'NDP theme song 1998'],
  ['Together', 1999, 'NDP theme song 1999', [], 'NDP'], ['Shine on Me', 2000, 'NDP theme song 2000'], ['Where I Belong', 2001, 'NDP theme song 2001 (Tanya Chua)', [], 'Tanya Chua'],
  ['We Will Get There', 2002, 'NDP theme song 2002 and 2014'], ['One United People', 2003, 'NDP theme song 2003'], ['Reach Out for the Skies', 2005, 'NDP theme song 2005'],
  ['My Island Home', 2006, 'NDP theme song 2006'], ["There's No Place I'd Rather Be", 2007, 'NDP theme song 2007'], ['Will You', 2007, 'NDP theme song 2007', [], 'NDP'],
  ['Shine for Singapore', 2008, 'NDP theme song 2008'], ['What Do You See?', 2009, 'NDP theme song 2009 (Electrico)', ['What Do You See'], 'Electrico'],
  ['Song for Singapore', 2010, 'NDP theme song 2010 (Corrinne May)'], ['In a Heartbeat', 2011, 'NDP theme song 2011', [], 'NDP'], ['Love at First Light', 2012, 'NDP theme song 2012'],
  ['One Singapore', 2013, 'NDP theme song 2013'], ['Our Singapore', 2015, 'NDP theme song 2015 and 2019 (Dick Lee, JJ Lin)'], ["Tomorrow's Here Today", 2016, 'NDP theme song 2016'],
  ["Because It's Singapore", 2017, 'NDP theme song 2017'], ['Everything I Am', 2020, 'NDP theme song 2020 (Nathan Hartono)', [], 'NDP'], ['The Road Ahead', 2021, 'NDP theme song 2021', [], 'NDP'],
  ['Stronger Together', 2022, 'NDP theme song 2022', [], 'NDP'], ['Shine Your Light', 2023, 'NDP theme song 2023', [], 'NDP'], ['Not Alone', 2024, 'NDP theme song 2024 (Benjamin Kheng)', [], 'NDP'],
  ['Here We Are', 2025, 'NDP theme song 2025', [], 'NDP'], ["You'll Be Okay", 2026, 'NDP song 2026', ['You Will Be Okay'], 'NDP'], ['Giants', 2026, 'NDP song 2026 (Iman Fandi)', [], 'NDP'],
  ['Sparkle', 2026, 'NDP theme song 2026', [], 'NDP'],
  ['Majulah Singapura', 1958, 'the national anthem', ['National Anthem', 'Onward Singapore', 'Singapore National Anthem']],
  ['Moments of Magic', 1999, 'the millennium song'], ['Singapura, Sunny Island', 1962, 'community song', ['Singapura Sunny Island', 'Sunny Island']],
  ['These Are the Days', 2015, 'SG50 Gift of Song winner', [], 'SG50'], ["There's a Part for Everyone", 1984, 'Sing Singapore 1988'], ['This Is My Land', '', 'Sing Singapore 1988'],
  ['Sing a Song of Singapore', '', 'Sing Singapore 1988', ['Sing a Song for Singapore']], ['Chan Mali Chan', '', 'community song (Malay)'],
  ['Di Tanjong Katong', '', 'community song (Malay)', ['Di Tanjung Katong', 'Di-Tanjong Katong']], ['Semoga Bahagia', '', "the Children's Day song (Zubir Said)"],
  ['Xiao Ren Wu De Xin Sheng', 1986, 'Mandarin patriotic song (小人物的心声)', ['Voices from the Heart', 'Xiaorenwu de Xinsheng'], '小人物的心声'],
  ['Xiangxin Wo Ba Xinjiapo', '', 'Mandarin patriotic song (相信我吧，新加坡)', ['Believe in Me Singapore'], '相信我吧'],
  ['Wu Suo Nan Yang', '', 'Mandarin song, Sing Singapore 1988 (雾锁南洋)', ['Fog over Nanyang'], '雾锁南洋'], ['Wo De Sheng Huo Zai Zhe Li', '', 'Mandarin song, Sing Singapore 1988 (我的生活在这里)', ['My Life Is Here'], '我的生活在这里'],
  ['Munnaeru Vaalibaa', 1966, 'community song (Tamil)'], ['Engkal Singapore', 1966, 'community song (Tamil)'], ['Singai Naadu', 2012, 'Tamil patriotic song'], ['Jinkli Nona', '', 'Kristang folk song'],
  ['Sangeduthu Oothuvolam', '', 'Tamil patriotic song of the 1960s'], ['A Pretty Island', '', 'patriotic song of the 1960s'], ['The Fair Shore of Singapore', '', 'patriotic song of the 1960s'],
  ['Selamat Datang ke Singapura', '', 'patriotic song of the 1960s', ['Selamat Datang ke-Singapura']], ['Salute to Singapore', '', 'patriotic song of the 1960s'],
  ["It's National Day", '', 'National Day song of the 1960s-70s'], ['Pesta Hari Nasional', '', 'National Day song of the 1960s-70s'], ['Waktu Fajar', '', 'Sing Singapore 1998'],
]
const norm = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[’']/g, '').replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim()
// a video counts only if its title also ties it to Singapore (Godzilla's "The Road Ahead" and Malaysian children's videos of "Chan Mali Chan" do not)
const SINGAPORE = /\b(ndp|national day|singapore|singapura|singaporean|sg ?50|sg ?60|sing ?singapore|majulah|merdeka|sg)\b|新加坡|国庆/i
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
const views = (t) => Number((t || '').replace(/[^0-9]/g, '')) || 0

async function youtube(q) {
  let r
  for (let k = 0; ; k++) {
    try { r = await fetch('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+cb; SOCS=CAI' } }); break }
    catch (e) { if (k >= 4) throw e; console.error('  YouTube refused, waiting', 30 * (k + 1), 's'); await sleep(30000 * (k + 1)) }
  }
  const h = await r.text(); const i = h.indexOf('var ytInitialData = '), j = h.indexOf(';</script>', i); if (i < 0 || j < 0) throw new Error('no results page for ' + q)
  const m = [null, h.slice(i + 'var ytInitialData = '.length, j)]
  const out = []; JSON.stringify(JSON.parse(m[1]), (k, v) => { if (v && v.videoRenderer) { const x = v.videoRenderer; out.push({ id: x.videoId, title: x.title?.runs?.map((r) => r.text).join('') ?? '', views: views(x.viewCountText?.simpleText) }) } return v })
  return out
}
;(async () => {
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {}
  for (const [title, year, , , hint] of SONGS) {
    if (cache[title]?.videos?.length) continue
    const q = hint && /[\u4e00-\u9fff]/.test(hint) ? hint + ' 新加坡' : `"${title.replace(/[?,]/g, '')}" ${hint ?? 'Singapore'} song`
    cache[title] = { q, videos: await youtube(q) }; fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1)); await sleep(4000)
  }
  const out = SONGS.map(([title, year, what, aliases = [], hint]) => {
    const names = [title, ...aliases, ...(hint && /[\u4e00-\u9fff]/.test(hint) ? [hint] : [])].map(norm)
    const seen = new Set(); let total = 0, n = 0
    for (const v of cache[title].videos) { const t = ' ' + norm(v.title) + ' '; if (!SINGAPORE.test(v.title) && !/[一-鿿]/.test(hint ?? '')) continue // another song with the same name
      if (seen.has(v.id) || !names.some((x) => t.includes(' ' + x + ' ') || (/[\u4e00-\u9fff]/.test(x) && t.includes(x)))) continue; seen.add(v.id); total += v.views; n++ }
    return { name: title, sig: total, videos: n, what, year, aliases }
  }).sort((a, b) => b.sig - a.sig)
  fs.writeFileSync(path.join(SG, 'ext/sg-ndp-song.json'), JSON.stringify(out, null, 1))
  console.log(out.length, 'songs'); console.log(out.map((o) => `${String(o.sig).padStart(10)} ${String(o.videos).padStart(2)} ${o.name} (${o.what})`).join('\n'))
})().catch((e) => { console.error(e); process.exit(1) })
