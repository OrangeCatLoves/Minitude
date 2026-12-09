// The autocorrect trial, step 3: outcomes by list, before/after and kind of input, with examples. Writes trial/summary.json and prints.
const fs = require('fs')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/trial'
const rows = fs.readdirSync(DIR).filter((f) => f.startsWith('res.')).flatMap((f) => { const [, q, which] = f.split('.'); return JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8')).map((r) => ({ ...r, q, which })) })
const QS = ['misc-retail-chain', 'places-mountain', 'food-street-food', 'music-singer']
const KINDS = ['keyboard mash', 'made-up word', 'two or three letters', 'everyday word', 'well-known thing of another kind', 'misspelt well-known answer', 'misspelt obscure answer']
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const out = {}
for (const q of QS) for (const which of ['before', 'after']) {
  const mine = rows.filter((r) => r.q === q && r.which === which)
  const ms = mine.reduce((s, r) => s + r.ms, 0) / mine.length
  console.log(`\n=== ${q} ${which.toUpperCase()}  (${mine.length} inputs, ${ms.toFixed(0)} ms a guess on average, slowest ${Math.max(...mine.map((r) => r.ms))} ms)`)
  for (const k of KINDS) {
    const r = mine.filter((x) => x.kind === k); if (!r.length) continue
    const c = (o) => r.filter((x) => x.outcome === o)
    let line = `${k.padEnd(34)} n=${String(r.length).padStart(3)}  accepted ${String(c('accepted').length).padStart(3)}  did-you-mean ${String(c('ask').length).padStart(3)}  several ${String(c('several').length).padStart(3)}  rejected ${String(c('rejected').length).padStart(3)}`
    if (k.startsWith('misspelt')) {
      const right = r.filter((x) => (x.outcome === 'ask' || x.outcome === 'accepted') && norm(x.answer) === norm(x.meant)).length
      line += `   -> the answer meant: ${right} of ${r.length}`
    }
    console.log(line)
    out[`${q}|${which}|${k}`] = { n: r.length, accepted: c('accepted').map((x) => [x.text, x.answer, x.how]), ask: c('ask').map((x) => [x.text, x.answer, x.meant]), several: c('several').map((x) => [x.text, x.count, x.meant]), rejected: c('rejected').map((x) => [x.text, x.meant]) }
  }
  if (which === 'after') {
    const ex = (k, o, n) => mine.filter((x) => x.kind === k && x.outcome === o).slice(0, n).map((x) => `${x.text} -> ${x.answer ?? x.count + ' answers'}`).join(', ')
    console.log('  e.g. mash, did-you-mean: ' + ex('keyboard mash', 'ask', 8))
    console.log('  e.g. made-up, did-you-mean: ' + ex('made-up word', 'ask', 8))
    console.log('  e.g. made-up, accepted: ' + ex('made-up word', 'accepted', 8))
    console.log('  e.g. everyday, accepted: ' + ex('everyday word', 'accepted', 10))
    console.log('  e.g. everyday, did-you-mean: ' + ex('everyday word', 'ask', 8))
    const wrong = mine.filter((x) => x.kind.startsWith('misspelt') && x.outcome !== 'rejected' && x.outcome !== 'several' && norm(x.answer) !== norm(x.meant)).slice(0, 8)
    console.log('  e.g. misspelt, matched to something else: ' + wrong.map((x) => `${x.text} (meant ${x.meant}) -> ${x.answer}`).join(', '))
  }
}
fs.writeFileSync(`${DIR}/summary.json`, JSON.stringify(out, null, 1))
