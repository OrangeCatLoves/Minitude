// For each name in people/yt-extra-names.txt (and the creators whose first lookup came back empty): the first channels YouTube's channel
// search gave, with handle, subscribers, the country on its about page and the start of its description, for checking by hand.
//   node ytreview.cjs     writes people/yt-review.txt
const fs = require('fs'), D = 'C:/Users/weibi/minitude/list-build/complete/sg/people/'
const c = JSON.parse(fs.readFileSync(D + 'yt-discover.json', 'utf8'))
const names = fs.readFileSync(D + 'yt-extra-names.txt', 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)
const out = []
for (const q of names) {
  const ids = c.q[q]; if (!ids) { out.push(`## ${q}: not searched yet`); continue }
  out.push(`## ${q}`)
  for (const id of ids.slice(0, 4)) {
    const x = c.ch[id]; if (!x) continue
    out.push(`   ${x.title} ${x.handle ?? ''} ${x.subs} [${c.country[id] ?? '?'}] ${String(x.desc ?? '').replace(/\s+/g, ' ').slice(0, 110)}`)
  }
}
fs.writeFileSync(D + 'yt-review.txt', out.join('\n')); console.log(out.length, 'lines')
