// The review sheet of every "For Singaporeans :)" question as built (build.cjs): wording, rules, how many answers, the rarity spread,
// where the answers come from, the best-known answers, a sample of the rare ones, a search over the whole list, and a box per
// question to keep it or drop it, with "Copy my notes".
//   node sheet2.cjs      writes list-build/complete/sg/review/index.html and review/data/<question>.js
const fs = require('fs'), path = require('path')
const SG = 'C:/Users/weibi/minitude/list-build/complete/sg'
const OUT = path.join(SG, 'review'); fs.mkdirSync(path.join(OUT, 'data'), { recursive: true })
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const { Q } = require('./build.cjs')
const TIER = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic']
const ORIGINAL = new Set(['sg-road', 'sg-neighbourhood', 'sg-mrt', 'sg-bus-service', 'sg-hawker-centre', 'sg-food', 'sg-mall', 'sg-school', 'sg-park', 'sg-condo', 'sg-worship', 'sg-hotel', 'sg-island', 'sg-landmark', 'sg-famous-person', 'sg-celebrity', 'sg-politician', 'sg-athlete', 'sg-tv', 'sg-film', 'sg-company'])
const BEFORE = { 'sg-road': 4812, 'sg-neighbourhood': 726, 'sg-mrt': 253, 'sg-bus-service': 632, 'sg-hawker-centre': 253, 'sg-food': 538, 'sg-mall': 268, 'sg-school': 721, 'sg-park': 484, 'sg-condo': 3238, 'sg-worship': 587, 'sg-hotel': 448, 'sg-island': 132, 'sg-landmark': 778, 'sg-famous-person': 1960, 'sg-celebrity': 354, 'sg-politician': 259, 'sg-athlete': 615, 'sg-tv': 474, 'sg-film': 316, 'sg-company': 643 }
const rows = []
for (const q of Q) {
  const f = path.join(SG, 'final', q.id + '.json'); if (!fs.existsSync(f)) continue
  const j = JSON.parse(fs.readFileSync(f, 'utf8'))
  const tiers = TIER.map((_, t) => j.answers.filter((a) => a.tier === t).length)
  const srcs = {}; for (const a of j.answers) for (const s of (a.src || '').split(', ').filter(Boolean)) { const k = s.replace(/ \(\d+ outlets\)/, ''); srcs[k] = (srcs[k] ?? 0) + 1 }
  fs.writeFileSync(path.join(OUT, 'data', q.id + '.js'), `D[${JSON.stringify(q.id)}]=${JSON.stringify(j.answers.map((a) => [a.name, a.tier, (a.aliases ?? []).slice(0, 6).join(' · ')]))};`)
  const mythic = j.answers.filter((a) => a.tier === 5); const step = Math.max(1, Math.floor(mythic.length / 40))
  rows.push({ q, j, tiers, srcs, top: j.answers.filter((a) => a.tier <= 1), rare: j.answers.filter((a) => a.tier >= 2 && a.tier <= 4).filter((_, i, x) => i % Math.max(1, Math.floor(x.length / 20)) === 0).slice(0, 20), myth: mythic.filter((_, i) => i % step === 0).slice(0, 40) })
}
const total = rows.reduce((s, r) => s + r.j.answers.length, 0)
const card = (r) => `<section id="${r.q.id}"><h2><span>${esc(r.q.prompt)}</span><span class="n"><b>${r.j.answers.length.toLocaleString('en-GB')}</b> answers${BEFORE[r.q.id] ? ` <small>(was ${BEFORE[r.q.id].toLocaleString('en-GB')})</small>` : ' <small class="new">NEW</small>'}</span></h2>
<p class="rules">${esc(r.q.rules)}</p>
<p class="small">${r.q.cat} · rarity: ${r.tiers.map((n, t) => `${TIER[t]} ${n.toLocaleString('en-GB')}`).join(' · ')}<br>From: ${Object.entries(r.srcs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} ${v.toLocaleString('en-GB')}`).join(' · ')}</p>
<p class="eg"><b>Common and Uncommon:</b> ${esc(r.top.map((a) => a.name).join(' · '))}</p>
<p class="eg"><b>Rare to Legendary, a sample:</b> ${esc(r.rare.map((a) => a.name).join(' · '))}</p>
<p class="eg"><b>Mythic, a sample:</b> ${esc(r.myth.map((a) => a.name).join(' · '))}</p>${(() => { const c = r.j.answers.filter((x) => /wiki.sg|creator|rankings/.test(x.src ?? '')).sort((x, y) => x.name.localeCompare(y.name)); return c.length ? `<p class="eg new2"><b>NEW: Singapore creators and wiki.sg people (${c.length}):</b> ${esc(c.map((x) => x.name).join(' · '))}</p>` : '' })()}
<p><input class="s" data-q="${r.q.id}" placeholder="Search all ${r.j.answers.length.toLocaleString('en-GB')} answers (and other spellings)" size="50"> <span class="hits"></span></p><div class="res"></div>
<p><button class="all" data-q="${r.q.id}">Show all ${r.j.answers.length.toLocaleString('en-GB')} answers</button></p><div class="full"></div>
<p class="pick"><label><input type="radio" name="p-${r.q.id}" value="keep" checked> Keep</label> <label><input type="radio" name="p-${r.q.id}" value="drop"> Drop</label> <input class="note" data-q="${r.q.id}" placeholder="Note (wording, an answer missing or wrong...)" size="60"></p></section>`
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>For Singaporeans :) the questions as built</title><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font:15px/1.5 system-ui,sans-serif;background:#f6f5f2;margin:0;color:#222}main{max-width:1050px;margin:auto;padding:24px}
section{background:#fff;border-radius:10px;padding:14px 20px;margin:14px 0;box-shadow:0 1px 3px #0002}h1{margin:0 0 6px}h2{font-size:18px;margin:0 0 4px;display:flex;gap:10px;align-items:baseline}
.n{margin-left:auto;font-size:15px;color:#555;white-space:nowrap}.n b{color:#000;font-size:18px}.new{color:#fff;background:#2e7d32;border-radius:4px;padding:0 5px}.rules{margin:2px 0}.small{font-size:13px;color:#555}.eg{font-size:13px;color:#333;margin:4px 0}
.res{font-size:13px;max-height:220px;overflow:auto}.res div{padding:1px 0}.t0{color:#666}.t5{color:#7b1fa2}.toc{columns:3;font-size:13px}button{font-size:15px;padding:6px 14px}.full{font-size:13px;max-height:600px;overflow:auto;border-top:1px solid #ddd}.full h3{font-size:14px;margin:10px 0 4px;position:sticky;top:0;background:#fff}.full ol{columns:3;margin:0;padding-left:2.2em}.full li{break-inside:avoid}.full li span{color:#888}.new2{background:#e8f5e9;padding:6px 8px;border-radius:6px}.pick{font-size:14px;background:#f3f1ec;padding:6px 8px;border-radius:6px}</style></head><body><main>
<h1>For Singaporeans :) the ${rows.length} questions, built</h1>
<p>Draft, 8 December 2026. <b>${total.toLocaleString('en-GB')} answers</b> in all. Your 21 questions are first, with how many answers they had on the first sheet; then ${rows.filter((r) => !ORIGINAL.has(r.q.id)).length} new ones. The answers come from the government's own registers (data.gov.sg), OpenStreetMap, Wikidata, Wikipedia, GeoNames, GBIF and Wiktionary, plus a hand-typed list of the best-known answers of each question (those are the Common ones). Search any list to check an answer is there. Mark each question Keep or Drop, add notes, then press the button and paste what it copies to me.</p>
<p><button id="copy">Copy my notes</button> <span id="done"></span></p>
<div class="toc">${rows.map((r) => `<div><a href="#${r.q.id}">${esc(r.q.prompt)}</a> ${r.j.answers.length.toLocaleString('en-GB')}</div>`).join('')}</div>
${rows.map(card).join('\n')}
</main><script>var D={};</script>${rows.map((r) => `<script src="data/${r.q.id}.js"></script>`).join('')}<script>
var T=${JSON.stringify(TIER)};
function k(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
document.querySelectorAll('input.s').forEach(function(inp){inp.addEventListener('input',function(){
  var q=inp.getAttribute('data-q'),t=k(inp.value),box=inp.parentNode.nextElementSibling,hits=inp.parentNode.querySelector('.hits');box.textContent='';if(t.length<2){hits.textContent='';return}
  var found=(D[q]||[]).filter(function(a){return k(a[0]).indexOf(t)>=0||k(a[2]).indexOf(t)>=0});hits.textContent=found.length+' found';
  found.slice(0,200).forEach(function(a){var d=document.createElement('div');d.className='t'+a[1];d.textContent=a[0]+'  ('+T[a[1]]+')'+(a[2]?'  also: '+a[2]:'');box.appendChild(d)})})});
document.querySelectorAll('button.all').forEach(function(b){b.addEventListener('click',function(){
  var q=b.getAttribute('data-q'),box=b.parentNode.nextElementSibling;if(box.childNodes.length){box.textContent='';b.textContent=b.textContent.replace('Hide','Show');return}
  b.textContent=b.textContent.replace('Show','Hide');var by=[[],[],[],[],[],[]];(D[q]||[]).forEach(function(a){by[a[1]].push(a)});
  by.forEach(function(list,t){if(!list.length)return;list.sort(function(x,y){return x[0].localeCompare(y[0])});
    var h=document.createElement('h3');h.className='t'+t;h.textContent=T[t]+' ('+list.length.toLocaleString('en-GB')+')';box.appendChild(h);
    var ol=document.createElement('ol');list.forEach(function(a){var li=document.createElement('li');li.textContent=a[0];if(a[2]){var sp=document.createElement('span');sp.textContent='  also: '+a[2];li.appendChild(sp)}ol.appendChild(li)});box.appendChild(ol)})})});
document.getElementById('copy').addEventListener('click',function(){
  var lines=[];document.querySelectorAll('section[id]').forEach(function(s){var id=s.id,p=s.querySelector('input[type=radio]:checked'),n=s.querySelector('input.note');var v=p?p.value:'keep';if(v!=='keep'||(n&&n.value.trim()))lines.push(id+': '+v.toUpperCase()+(n&&n.value.trim()?' | '+n.value.trim():''))});
  navigator.clipboard.writeText('FOR SINGAPOREANS, MY NOTES ('+lines.length+'):\\n'+(lines.join('\\n')||'keep all, no notes')).then(function(){document.getElementById('done').textContent='Copied.'})});
</script></body></html>`
fs.writeFileSync(path.join(OUT, 'index.html'), html)
console.log(rows.length, 'questions,', total, 'answers ->', path.join(OUT, 'index.html'))
