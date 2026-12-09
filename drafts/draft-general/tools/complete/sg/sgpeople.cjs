// From people/people.json to the answer files of three questions: Singaporean singers, actors (men) and actresses (women).
// A person can be in more than one (Kit Chan sings and acts).
// Who counts as Singaporean: Singapore citizenship on Wikidata and born in Singapore; or a place in Wikipedia's Singaporean actor or singer categories
// (English or Chinese) or its List of Singaporean singers; or a Star Awards acting or popularity nomination (Mediacorp's artistes) unless
// Wikidata gives only a citizenship other than Singapore or Malaysia (guest stars from Taiwan and Hong Kong); or born in Singapore with
// no citizenship recorded. Adult-film performers and people who are not performers are left out.
// Rarity: the average of two ranks: Wikipedia page views (English + Chinese, last 60 days), and how Singaporean their fame is (Star
// Awards nominations, Singaporean categories in both Wikipedias, born in Singapore). So Jet Li and Gong Li, Singapore citizens famous
// everywhere else, come out rare; Zoe Tay and Chen Hanwei common.
//   node sgpeople.cjs      writes ext/sg-singer.json, ext/sg-actor.json, ext/sg-actress.json and people/unsure.txt
const fs = require('fs')
const D = 'C:/Users/weibi/minitude/list-build/complete/sg/'
const people = JSON.parse(fs.readFileSync(D + 'people/people.json', 'utf8'))
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function wdget(q) { for (let k = 0; ; k++) { await sleep(1500); const t = await (await fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&' + q, { headers: { 'User-Agent': 'list-build/1.0 (offline word-list builder)' } })).text(); if (t.startsWith('{')) return JSON.parse(t); if (k > 8) throw new Error(t.slice(0, 60)); console.error('  Wikidata busy, waiting', 30 * (k + 1), 's'); await sleep(30000 * (k + 1)) } }
// left out by hand: a drama role picked up from a Star Awards table, an author, a child actor later convicted, adult films
const DROP = new Set(['Annabel Chong', 'Tan Kah Kee', 'Anita Moorjani', 'Amos Yee Pang Sang', 'Amos Yee'])
// people Chinese Wikipedia has but no source writes in Latin letters: their names in Hanyu Pinyin, as Singapore writes them
const PINYIN = { '王雷': 'Wang Lei', '朱哲伟': 'Zhu Zhewei', '翁興昂': "Weng Xing'ang", '吴委恩': 'Wu Weien', '郑六月': 'Zheng Liuyue', '秦雯彬': 'Qin Wenbin',
  '楊馥蔚': 'Yang Fuwei', '張小英': 'Zhang Xiaoying', '蔡榮祖': 'Cai Rongzu', '黃宇哲': 'Huang Yuzhe', '關明玉': 'Guan Mingyu' }
const GENDER = { 'Abigail Chay': 'f', 'Kusuma Sulist': 'f', 'Alias Conggo': 'm', 'Aziz King Godobel': 'm', 'Abdullah Sani': 'm' }
const ADULT = new Set(['Q488111', 'Q3286043', 'Q1131552']) // pornographic actor, pornographic film actor (variants), erotic model
const PERFORMER = /actor|actress|singer|rapper|musician|presenter|host|comedian|entertainer|model|dancer|voice|songwriter|performer|vlogger|youtuber|influencer|radio|television|film|director|dj|disc jockey|artist|idol|beauty pageant/i
;(async () => {
  // occupations (P106 with English labels), cached
  const OF = D + 'people/occ.json', occ = fs.existsSync(OF) ? JSON.parse(fs.readFileSync(OF, 'utf8')) : {}
  const ids = people.filter((x) => /^Q\d+$/.test(x.id) && !occ[x.id]).map((x) => x.id)
  for (let i = 0; i < ids.length; i += 50) {
    const j = await wdget('props=claims&ids=' + ids.slice(i, i + 50).join('|'))
    for (const [id, e] of Object.entries(j.entities ?? {})) occ[id] = (e.claims?.P106 ?? []).map((v) => v.mainsnak?.datavalue?.value?.id).filter(Boolean)
  }
  const need = [...new Set(Object.values(occ).flat())].filter((q) => !occ['label:' + q])
  for (let i = 0; i < need.length; i += 50) {
    const j = await wdget('props=labels&languages=en&ids=' + need.slice(i, i + 50).join('|'))
    for (const [id, e] of Object.entries(j.entities ?? {})) occ['label:' + id] = e.labels?.en?.value ?? id
  }
  fs.writeFileSync(OF, JSON.stringify(occ))
  const occLabels = (x) => (occ[x.id] ?? []).map((q) => occ['label:' + q] ?? q)
  const KEEP_CIT = new Set(['Cui Peng']) // Singapore citizens born abroad whom only Wikidata lists, checked by hand
  const sg = (x) => {
    if (x.src.some((s) => /^Wikipedia/.test(s))) return true
    // Wikidata's citizenship alone is not enough (it calls Jun Togawa and some Indonesian actors Singaporean): born in Singapore too
    if (x.cit.includes('Q334') && !x.star.length) return x.born.includes('Q334') || KEEP_CIT.has(x.name)
    if (x.cit.includes('Q334')) return true
    if (x.star.length) return !x.cit.length || x.cit.includes('Q833')
    return x.born.includes('Q334') && !x.cit.length
  }
  const latinName = (s) => /^[\p{Script=Latin}\p{N}\s'’.,()\-&"]+$/u.test(s ?? '')
  const out = { singer: [], actor: [], actress: [] }, unsure = []
  for (const x of people) {
    if (x.notHuman || DROP.has(x.name) || !sg(x)) continue
    if ((occ[x.id] ?? []).some((q) => ADULT.has(q)) || /pornograph/i.test(occLabels(x).join())) { unsure.push('adult films, left out: ' + x.name); continue }
    const role = new Set(x.role)
    if (!role.has('singer') && !role.has('actor')) continue
    if (occ[x.id]?.length && !occLabels(x).some((o) => PERFORMER.test(o)) && !x.star.length && !x.src.some((s) => /^Wikipedia/.test(s))) { unsure.push('not a performer by occupation, left out: ' + x.name + ' (' + occLabels(x).join(', ') + ')'); continue }
    let name = (/^Q\d+$/.test(x.name ?? '') || !x.name ? PINYIN[x.zh] ?? x.name : x.name) ?? ''
    name = name.replace(/\s*\((singer|actor|actress|Singaporean[^)]*|entertainer|host|musician|rapper)\)$/i, '').replace(/"/g, '').trim()
    if (!latinName(name) || /^Q\d+$/.test(name)) { unsure.push('no Latin name: ' + (x.name ?? x.id) + ' ' + (x.zh ?? '') + ' ' + x.id); continue }
    const aliases = [...new Set([...(x.aliases ?? []).filter(latinName), ...(x.zh ? [x.zh] : [])])].filter((a) => a !== name)
    const local = x.star.length * 2 + x.src.filter((s) => /^Wikipedia (en|zh) |List of Singaporean/.test(s)).length + (x.born.includes('Q334') ? 1 : 0) + (x.cit.includes('Q334') ? 1 : 0)
    const row = { name, aliases, views: x.views, local, id: x.id, src: x.src.join('; ') }
    // a singer's Singapore fame: the singer categories and list (not the Star Awards, which are for acting and popularity on TV)
    const singLocal = x.src.filter((s) => /^Wikipedia (en|zh) .*(singer|rapper|busker|pop|歌手)|List of Singaporean singers/i.test(s)).length * 2 + (x.born.includes('Q334') ? 1 : 0) + (x.cit.includes('Q334') ? 1 : 0)
    if (role.has('singer')) out.singer.push({ ...row, local: singLocal })
    if (role.has('actor')) {
      const g = GENDER[name] ?? x.gender ?? (x.g.length === 1 ? x.g[0] : null)
      if (g === 'm') out.actor.push({ ...row }); else if (g === 'f') out.actress.push({ ...row }); else unsure.push('gender unknown: ' + name + ' ' + x.id)
    }
  }
  // well-known performers no source above lists as such (checked by hand): name, question, other names
  for (const [name, k, ...aliases] of [['Siti Khalijah', 'actress', 'Siti Khalijah Zainal'], ['Fauzi Laily', 'actor'], ['Akeem Jahat', 'singer']])
    if (!out[k].some((o) => o.name === name)) out[k].push({ name, aliases, views: 0, local: 1, id: null, src: 'hand list' })
  for (const [k, v] of Object.entries(out)) {
    const rank = (f) => { const r = new Map(); [...v].sort((a, b) => b[f] - a[f]).forEach((o, i) => r.set(o, i)); return r }
    const rv = rank('views'), rl = rank('local')
    for (const o of v) o.sig = Math.round((10000 - (rv.get(o) + rl.get(o)) / 2) * 1e6) + o.views
    v.sort((a, b) => b.sig - a.sig)
    fs.writeFileSync(D + 'ext/sg-' + k + '.json', JSON.stringify(v, null, 1)); console.log(k, v.length, '| top:', v.slice(0, 12).map((o) => o.name).join(', '))
  }
  fs.writeFileSync(D + 'people/unsure.txt', unsure.join('\n')); console.log(unsure.length, 'left out or unsure (people/unsure.txt)')
})()
