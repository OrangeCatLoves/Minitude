// Builds review.html: every live question by genre with a GENERAL tick (the first pass from general.txt), and the 16 new country-letter questions
// (list-build/letters) with their answers by rarity and their gems, for the owner to review. Ticking or unticking updates the counts; "Copy my
// changes" gives a short list to paste back.   node drafts/draft-general/tools/sheet.cjs
const fs = require('fs'), path = require('path')
const Database = require(path.join(__dirname, '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
const ROOT = path.join(__dirname, '..')
const SNAP = 'C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db'
const db = new Database(SNAP, { readonly: true })
const qs = db.prepare("select q.id, q.category, q.prompt, (select count(*) from answers a where a.question_id = q.id) n from questions q where q.status = 'approved' order by q.category, q.prompt").all()
const general = new Set(fs.readFileSync(path.join(ROOT, 'general.txt'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')))
const letters = JSON.parse(fs.readFileSync('C:/Users/weibi/minitude/list-build/letters/bank.json', 'utf8')).questions
const lgems = JSON.parse(fs.readFileSync('C:/Users/weibi/minitude/list-build/letters/gems.json', 'utf8')).gems
const TIER = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic']
const retier = JSON.parse(fs.readFileSync('C:/Users/weibi/minitude/list-build/letters/retier.json', 'utf8'))
const prompts = { 'places-country': 'Name a country.', 'places-capital-city': 'Name a national capital city.' }
const data = {
  questions: qs.map((q) => ({ id: q.id, cat: q.category, prompt: q.prompt, n: q.n, gen: general.has(q.prompt) })),
  fixes: Object.keys(prompts).map((id) => ({ prompt: prompts[id], rows: retier.filter((r) => r.question_id === id) })),
  letters: letters.map((q) => ({ id: q.id, prompt: q.prompt, n: q.answers.length, gem: lgems.find((g) => g.question_id === q.id), tiers: TIER.map((t, i) => q.answers.filter((a) => a.tier === i).map((a) => a.name)) })),
}
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>General questions: review (draft)</title>
<style>
:root { --ink:#070b17; --panel:#0b1122; --line:rgba(110,124,170,.3); --off:#eef2ff; --body:#d3daf0; --soft:#a3b0d6; --faint:#8190bb; --gold:#ffd866; --green:#46d078; }
* { box-sizing: border-box; }
body { margin:0; background:var(--ink); color:var(--body); font:15px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif; }
main { max-width:1100px; margin:0 auto; padding:24px 20px 80px; }
h1 { margin:0 0 6px; font-size:22px; color:var(--off); letter-spacing:.02em; }
h2 { margin:34px 0 8px; font-size:16px; color:var(--off); display:flex; justify-content:space-between; border-bottom:1px solid var(--line); padding-bottom:6px; }
h2 span { color:var(--soft); font-weight:400; }
.lead { color:var(--soft); max-width:900px; margin:6px 0; }
.bar { position:sticky; top:0; z-index:2; background:rgba(7,11,23,.96); border-bottom:1px solid var(--line); padding:10px 0; display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
.bar input[type=search] { flex:1; min-width:200px; padding:8px 10px; background:var(--panel); color:var(--off); border:1px solid var(--line); font:inherit; }
.bar select, .bar button { padding:8px 10px; background:var(--panel); color:var(--off); border:1px solid var(--line); font:inherit; cursor:pointer; }
.bar button.go { border-color:var(--gold); color:var(--gold); }
.total { color:var(--gold); font-weight:600; }
table.sum { border-collapse:collapse; margin:10px 0; font-size:14px; }
table.sum td, table.sum th { padding:4px 12px 4px 0; text-align:left; }
table.sum th { color:var(--faint); font-weight:500; }
.rows { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:2px 18px; }
@media (max-width:760px){ .rows { grid-template-columns:1fr; } }
label.q { display:flex; gap:8px; align-items:baseline; padding:3px 6px; border-radius:3px; cursor:pointer; }
label.q:hover { background:var(--panel); }
label.q.on { color:var(--off); }
label.q.on .p { color:#c9f7d8; }
label.q .n { margin-left:auto; color:var(--faint); font-size:12px; white-space:nowrap; }
label.q.changed { outline:1px dashed var(--gold); }
.new { margin:8px 0; padding:10px 12px; background:var(--panel); border:1px solid var(--line); }
.new summary { cursor:pointer; color:var(--off); }
.new .t { margin:6px 0 0; font-size:13.5px; }
.new .t b { color:var(--soft); display:inline-block; min-width:86px; }
.gem { color:#d8bcff; }
.was { color:var(--faint); font-size:12px; }
.tag { font-size:11px; padding:1px 6px; border:1px solid var(--green); color:var(--green); margin-left:6px; }
#out { width:100%; min-height:120px; margin-top:10px; background:var(--panel); color:var(--off); border:1px solid var(--line); font:13px/1.4 ui-monospace,Menlo,Consolas,monospace; display:none; }
</style></head><body><main>
<h1>GENERAL QUESTIONS · REVIEW (DRAFT)</h1>
<p class="lead">Every live question, by genre. A <b style="color:#c9f7d8">ticked</b> question is GENERAL: the Daily would only use these, and General is the default choice of a solo run. My first pass ticks the ones an ordinary adult anywhere could answer a few of without thinking. Tick or untick anything; your changes are outlined in gold. When you are done, press <b>Copy my changes</b> and paste the list to me.</p>
<p class="lead">At the end: the <b>16 new questions</b>, "Name a country with the letter X in its name" (every letter found in 30 or more country names), in Places and General, with their answers by rarity and their gem.</p>
<div class="bar">
  <input type="search" id="find" placeholder="Search a question...">
  <select id="show"><option value="all">All questions</option><option value="gen">General only</option><option value="not">Not General only</option><option value="changed">My changes only</option></select>
  <span>General: <span class="total" id="tot"></span></span>
  <button class="go" id="copy">Copy my changes</button>
</div>
<table class="sum" id="sum"></table>
<div id="cats"></div>
<h2>New: a country with the letter X in its name <span>16 questions, all General</span></h2>
<p class="lead">A country counts when its usual English name or a common other name has the letter (Czech Republic for R, Burma for B, Holland for H); any accepted spelling of it then counts. Rarities follow measured fame (the same ranking as the fix below), so a country has the same rarity in every question. Each gem is a different country: the least-known Mythic country with the letter that no other letter took. Open a question to see every answer.</p>
<div id="new"></div>
<h2>Fixed: two live questions whose rarities followed the alphabet <span>rarity by measured fame</span></h2>
<p class="lead">When the bank was first seeded, "Name a country." and "Name a national capital city." were given rarities in ALPHABETICAL order below their best-known answers (today Sweden, Ukraine and Vietnam score Mythic and Afghanistan Rare; Oslo is Rare and Zagreb Mythic). Every other question was checked the same way: none follows the alphabet. The fix ranks every answer by measured fame and keeps each question's number of answers per rarity. Fame is the middle of three independent ranks, so no single measure's quirk decides: readers of its English Wikipedia article (2023 to 2025), readers in every language of Wikipedia (past year), and how often “in &lt;name&gt;” appears in English books (2015 to 2019; left out where a name means something else too, like Georgia or Victoria). The same ranking gives the rarities of the 16 new questions, so a country scores the same everywhere. Open a question to see every answer, best-known first, with its old rarity where it changes.</p>
<div id="fix"></div>
<textarea id="out" readonly></textarea>
</main>
<script>
const DATA = ${JSON.stringify(data)};
const first = new Map(DATA.questions.map((q) => [q.id, q.gen]))
const state = new Map(first)
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e }
const cats = [...new Set(DATA.questions.map((q) => q.cat))]
const host = document.getElementById('cats'), labels = []
for (const cat of cats) {
  const h = el('h2'); const cnt = el('span'); h.append(el('b', '', cat), cnt); host.append(h)
  const box = el('div', 'rows'); host.append(box)
  for (const q of DATA.questions.filter((x) => x.cat === cat)) {
    const lab = el('label', 'q'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = state.get(q.id)
    lab.append(cb, el('span', 'p', q.prompt), el('span', 'n', q.n.toLocaleString('en') + ' answers'))
    cb.addEventListener('change', () => { state.set(q.id, cb.checked); paint() })
    box.append(lab); labels.push({ q, lab, cb, cnt, cat })
  }
}
const nh = document.getElementById('new')
for (const q of DATA.letters) {
  const d = el('details', 'new'); const s = el('summary'); s.append(el('span', '', q.prompt + '  '), el('span', 'tag', 'NEW · GENERAL'), el('span', '', '  ' + q.n + ' countries'))
  d.append(s)
  ;['Common','Uncommon','Rare','Exotic','Legendary','Mythic'].forEach((t, i) => { const p = el('p', 't'); p.append(el('b', '', t + ' (' + q.tiers[i].length + ')'), document.createTextNode(q.tiers[i].join(', ') || '-')); d.append(p) })
  const g = el('p', 't gem'); g.append(el('b', '', 'Gem'), document.createTextNode(q.gem.answer + ': ' + q.gem.description)); d.append(g)
  nh.append(d)
}
const fh = document.getElementById('fix'), TN = ['Common','Uncommon','Rare','Exotic','Legendary','Mythic']
for (const f of DATA.fixes) {
  const d = el('details', 'new'); const moved = f.rows.filter((r) => r.from !== r.to).length
  const s = el('summary'); s.append(el('span', '', f.prompt + '  '), el('span', 'tag', 'LIVE · FIX'), el('span', '', '  ' + f.rows.length + ' answers, ' + moved + ' change rarity')); d.append(s)
  TN.forEach((t, i) => {
    const p = el('p', 't'); const rows = f.rows.filter((r) => r.to === i); p.append(el('b', '', t + ' (' + rows.length + ')'))
    rows.forEach((r, k) => { if (k) p.append(document.createTextNode(', ')); p.append(document.createTextNode(r.name)); if (r.from !== r.to) p.append(el('span', 'was', ' (was ' + TN[r.from] + ')')) })
    d.append(p)
  })
  fh.append(d)
}
function paint() {
  const find = document.getElementById('find').value.trim().toLowerCase(), show = document.getElementById('show').value
  for (const r of labels) {
    const on = state.get(r.q.id), ch = on !== first.get(r.q.id)
    r.lab.classList.toggle('on', on); r.lab.classList.toggle('changed', ch)
    const vis = (!find || r.q.prompt.toLowerCase().includes(find)) && (show === 'all' || (show === 'gen' && on) || (show === 'not' && !on) || (show === 'changed' && ch))
    r.lab.style.display = vis ? '' : 'none'
  }
  const sum = document.getElementById('sum'); sum.textContent = ''
  const hr = el('tr'); for (const t of ['Genre', 'Questions', 'General']) hr.append(el('th', '', t)); sum.append(hr)
  let tg = 0
  for (const cat of cats) {
    const all = labels.filter((r) => r.cat === cat), g = all.filter((r) => state.get(r.q.id)).length + (cat === 'Places' ? DATA.letters.length : 0)
    tg += g
    const tr = el('tr'); tr.append(el('td', '', cat), el('td', '', String(all.length + (cat === 'Places' ? DATA.letters.length : 0))), el('td', '', String(g))); sum.append(tr)
    all[0].cnt.textContent = (g - (cat === 'Places' ? DATA.letters.length : 0)) + ' of ' + all.length + ' General' + (cat === 'Places' ? ' (plus the 16 new)' : '')
  }
  document.getElementById('tot').textContent = tg + ' of ' + (DATA.questions.length + DATA.letters.length) + ' (including the 16 new)'
}
document.getElementById('find').addEventListener('input', paint)
document.getElementById('show').addEventListener('change', paint)
document.getElementById('copy').addEventListener('click', () => {
  const add = [], drop = []
  for (const r of labels) { const on = state.get(r.q.id); if (on !== first.get(r.q.id)) (on ? add : drop).push(r.q.prompt) }
  const text = add.length + drop.length === 0 ? 'No changes: the General list is fine as it is.' : ['MAKE GENERAL:', ...add.map((p) => '+ ' + p), '', 'NOT GENERAL:', ...drop.map((p) => '- ' + p)].join('\\n')
  const out = document.getElementById('out'); out.style.display = 'block'; out.value = text; out.select()
  navigator.clipboard?.writeText(text).then(() => { document.getElementById('copy').textContent = 'Copied: paste it to Claude' }, () => {})
})
paint()
</script></body></html>`
fs.writeFileSync(path.join(ROOT, 'review.html'), html)
console.log('wrote review.html:', data.questions.length, 'questions,', data.questions.filter((q) => q.gen).length, 'General, plus', data.letters.length, 'new')
