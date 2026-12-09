// The review sheet of the 320 General questions as merged (final/<question>.json, from merge.cjs): for each question the wording, the
// rules, how many answers, the rarity spread, the best-known answers, a sample of the rarer ones, the gem, a search over every answer and
// other spelling, and the whole list by rarity. Made to be read by the owner and helpers (9 Dec 2026: "my friend wants to help").
// The answers of a question load only when they are searched or shown (the biggest lists have 700,000 answers), so the page opens fast.
// ONE file (the owner, 10 Dec 2026: "I just want to send a html file"): every question's answers are packed inside the page, gzipped and in
// base64, one block per question, and unpacked by the browser (DecompressionStream) when the question is searched or shown.
//   node general-sheet.cjs      writes list-build/complete/minitude-general-questions.html
const fs = require('fs'), path = require('path')
const C = 'C:/Users/weibi/minitude/list-build/complete'
const zlib = require('zlib')
const FILE = path.join(C, 'minitude-general-questions.html')
const packed = {}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const TIER = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic']
const SHOW_MAX = 3000 // per rarity, in "show all": a list of 700,000 would stall the browser (search finds the rest)
const rows = []
for (const f of fs.readdirSync(path.join(C, 'final')).filter((f) => f.endsWith('.json') && !f.startsWith('summary'))) {
  const j = JSON.parse(fs.readFileSync(path.join(C, 'final', f), 'utf8'))
  const tiers = TIER.map((_, t) => j.answers.filter((a) => a.tier === t).length)
  // one line an answer: name TAB rarity TAB up to 4 other spellings joined by ' · '
  const clean = (t) => t.replace(/[\t\n]/g, ' ')
  packed[j.id] = zlib.gzipSync(j.answers.map((a) => [clean(a.name), a.tier, clean((a.aliases ?? []).slice(0, 4).join(' · '))].join('\t')).join('\n'), { level: 9 }).toString('base64')
  const pick = (list, n) => list.filter((_, i) => i % Math.max(1, Math.floor(list.length / n)) === 0).slice(0, n)
  rows.push({ j, tiers, gem: j.answers.find((a) => a.gem), top: j.answers.filter((a) => a.tier <= 1).slice(0, 80), rare: pick(j.answers.filter((a) => a.tier >= 2 && a.tier <= 4), 24), myth: pick(j.answers.filter((a) => a.tier === 5), 30) })
}
rows.sort((a, b) => a.j.category.localeCompare(b.j.category) || a.j.prompt.localeCompare(b.j.prompt))
const total = rows.reduce((s, r) => s + r.j.answers.length, 0)
const cats = [...new Set(rows.map((r) => r.j.category))]
const n = (x) => x.toLocaleString('en-GB')
const card = (r) => `<section id="${r.j.id}"><h2><span>${esc(r.j.prompt)}</span><span class="n"><b>${n(r.j.answers.length)}</b> answers</span></h2>
<p class="rules">${esc(r.j.rules)}</p>
<p class="small">${esc(r.j.category)} · <code>${r.j.id}</code> · rarity: ${r.tiers.map((c, t) => `<span class="t${t}">${TIER[t]} ${n(c)}</span>`).join(' · ')}${r.gem ? ` · gem: <b class="gem">${esc(r.gem.name)}</b>` : ''}</p>
<p class="eg"><b>Common and Uncommon${r.top.length === 80 ? ' (first 80)' : ''}:</b> ${esc(r.top.map((a) => a.name).join(' · '))}</p>
<p class="eg"><b>Rare to Legendary, a sample:</b> ${esc(r.rare.map((a) => a.name).join(' · '))}</p>
<p class="eg"><b>Mythic, a sample:</b> ${esc(r.myth.map((a) => a.name).join(' · '))}</p>
<p><input class="s" data-q="${r.j.id}" placeholder="Search all ${n(r.j.answers.length)} answers (and other spellings)" size="50"> <span class="hits"></span></p><div class="res"></div>
<p><button class="all" data-q="${r.j.id}">Show all by rarity</button></p><div class="full"></div>
<p class="pick"><input class="note" data-q="${r.j.id}" placeholder="Notes: answers missing, wrong, or in the wrong rarity" size="80"></p></section>`
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Minitude: the ${rows.length} General questions and their answers</title><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font:15px/1.5 system-ui,sans-serif;background:#f6f5f2;margin:0;color:#222}main{max-width:1100px;margin:auto;padding:24px}
section{background:#fff;border-radius:10px;padding:14px 20px;margin:14px 0;box-shadow:0 1px 3px #0002}h1{margin:0 0 6px}h2{font-size:18px;margin:0 0 4px;display:flex;gap:10px;align-items:baseline}
h3.cat{margin:28px 0 0;font-size:20px}.n{margin-left:auto;font-size:15px;color:#555;white-space:nowrap}.n b{color:#000;font-size:18px}.rules{margin:2px 0}.small{font-size:13px;color:#555}.eg{font-size:14px;margin:6px 0}
.res{font-size:13px;max-height:260px;overflow:auto}.full{font-size:13px;max-height:600px;overflow:auto}.full ol{columns:3;margin:4px 0 10px}.full span,.res span{color:#888}
.t0{color:#555}.t1{color:#2e7d32}.t2{color:#1565c0}.t3{color:#6a1b9a}.t4{color:#e65100}.t5{color:#ad1457}.gem{color:#00838f}.toc{columns:3;font-size:13px}.toc h4{margin:8px 0 2px}button{font-size:15px;padding:6px 14px}
#filter{font-size:15px;padding:4px 8px}</style></head><body><main>
<h1>The ${rows.length} General questions and their answers</h1>
<p>Draft bank, ${new Date().toISOString().slice(0, 10)}. <b>${n(total)} answers</b> in all. Each answer has one rarity (Common, Uncommon, Rare, Exotic, Legendary, Mythic: rarer answers score more), set by how well known it is; the grey names are other ways of writing the same answer, which count too. Each question also has one hidden "gem", a very obscure answer worth the most. A question's answers load when you search them or press "Show all".</p>
<p>Find a question: <input id="filter" placeholder="type part of a question" size="40"> <button id="copy">Copy my notes</button> <span id="done"></span></p>
<div class="toc">${cats.map((c) => `<h4>${esc(c)}</h4>` + rows.filter((r) => r.j.category === c).map((r) => `<div class="ti"><a href="#${r.j.id}">${esc(r.j.prompt)}</a> ${n(r.j.answers.length)}</div>`).join('')).join('')}</div>
${cats.map((c) => `<h3 class="cat">${esc(c)}</h3>` + rows.filter((r) => r.j.category === c).map(card).join('\n')).join('\n')}
</main>${Object.entries(packed).map(([id, b]) => `<script type="text/plain" id="z-${id}">${b}</script>`).join('\n')}
<script>var D={},T=${JSON.stringify(TIER)},MAX=${SHOW_MAX};
function k(s){return String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function load(q,then){if(D[q])return then();var b=atob(document.getElementById('z-'+q).textContent),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(function(t){D[q]=t.split('\\n').map(function(l){var p=l.split('\\t');return [p[0],+p[1],p[2]||'']});then()})}
document.getElementById('filter').addEventListener('input',function(e){var t=k(e.target.value);document.querySelectorAll('section[id]').forEach(function(s){s.style.display=!t||k(s.querySelector('h2 span').textContent).indexOf(t)>=0?'':'none'});document.querySelectorAll('.ti').forEach(function(d){d.style.display=!t||k(d.textContent).indexOf(t)>=0?'':'none'})});
document.querySelectorAll('input.s').forEach(function(inp){var timer;inp.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(function(){
  var q=inp.getAttribute('data-q'),t=k(inp.value),box=inp.parentNode.nextElementSibling,hits=inp.parentNode.querySelector('.hits');box.textContent='';if(t.length<2){hits.textContent='';return}
  hits.textContent='loading...';load(q,function(){var found=D[q].filter(function(a){return k(a[0]).indexOf(t)>=0||k(a[2]).indexOf(t)>=0});hits.textContent=found.length.toLocaleString('en-GB')+' found'+(found.length>300?' (first 300 shown)':'');
  found.slice(0,300).forEach(function(a){var d=document.createElement('div');d.className='t'+a[1];d.textContent=a[0]+'  ('+T[a[1]]+')';if(a[2]){var sp=document.createElement('span');sp.textContent='  also: '+a[2];d.appendChild(sp)}box.appendChild(d)})})},250)})});
document.querySelectorAll('button.all').forEach(function(b){b.addEventListener('click',function(){
  var q=b.getAttribute('data-q'),box=b.parentNode.nextElementSibling;if(box.childNodes.length){box.textContent='';b.textContent='Show all by rarity';return}
  b.textContent='loading...';load(q,function(){b.textContent='Hide';var by=[[],[],[],[],[],[]];D[q].forEach(function(a){by[a[1]].push(a)});
  by.forEach(function(list,t){if(!list.length)return;list.sort(function(x,y){return x[0].localeCompare(y[0])});
    var h=document.createElement('h3');h.className='t'+t;h.textContent=T[t]+' ('+list.length.toLocaleString('en-GB')+(list.length>MAX?', first '+MAX.toLocaleString('en-GB')+' A to Z shown: search finds the rest':'')+')';box.appendChild(h);
    var ol=document.createElement('ol');list.slice(0,MAX).forEach(function(a){var li=document.createElement('li');li.textContent=a[0];if(a[2]){var sp=document.createElement('span');sp.textContent='  also: '+a[2];li.appendChild(sp)}ol.appendChild(li)});box.appendChild(ol)})})})});
document.getElementById('copy').addEventListener('click',function(){
  var lines=[];document.querySelectorAll('input.note').forEach(function(n){if(n.value.trim())lines.push(n.getAttribute('data-q')+': '+n.value.trim())});
  navigator.clipboard.writeText('GENERAL QUESTIONS, NOTES ('+lines.length+'):\\n'+(lines.join('\\n')||'no notes')).then(function(){document.getElementById('done').textContent='Copied.'})});
</script></body></html>`
fs.writeFileSync(FILE, html)
console.log(rows.length, 'questions,', total, 'answers ->', FILE, (fs.statSync(FILE).size / 1e6).toFixed(1), 'MB')
