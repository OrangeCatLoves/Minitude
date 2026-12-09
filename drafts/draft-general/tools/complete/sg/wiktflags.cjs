// The Wiktionary Singlish entries that carry a vulgar, derogatory, offensive or slur label in any English sense: never answers.
//   node wiktflags.cjs    writes list-build/complete/sg/ext/wiktionary-flagged.json
const fs = require('fs'), L = require('../lib.cjs')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg/ext'
const w = JSON.parse(fs.readFileSync(DIR + '/wiktionary.json', 'utf8'))
const titles = [...new Set([...w.Singlish, ...w.Singapore_English])]
;(async () => {
  const flagged = []
  for (let i = 0; i < titles.length; i += 50) {
    const t = titles.slice(i, i + 50).map(encodeURIComponent).join('|')
    const j = await L.get(`https://en.wiktionary.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&titles=${t}`)
    for (const p of j.query?.pages ?? []) {
      const text = p.revisions?.[0]?.slots?.main?.content ?? ''
      const en = text.split(/\n==(?=[^=])/).find((s) => /^\s*English\s*==/.test(s)) ?? text
      if (/\{\{(lb|lbl|label|q|qualifier|i)\|[^}]*\b(vulgar|derogatory|offensive|slur|ethnic slur|pejorative|obscene|profanity|sexual)\b/i.test(en)) flagged.push(p.title)
    }
  }
  fs.writeFileSync(DIR + '/wiktionary-flagged.json', JSON.stringify(flagged))
  console.log(flagged.length, 'flagged:', flagged.join(' | '))
})()
