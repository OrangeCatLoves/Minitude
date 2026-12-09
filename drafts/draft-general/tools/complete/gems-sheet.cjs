// The gems review page (the owner, 10 Dec 2026: "For my gems please put in a html file for both general and SG genre for me to review").
// One file, nothing to install: every gem of the bank that is live (320 General, 60 For Singaporeans), with its question, its one-line
// description, its other spellings, how many Mythic answers the question has and a dozen of them to swap in, and an OK / CHANGE choice
// and a note per gem, kept in the browser, with a button that copies every note as text.
//   node gems-sheet.cjs [database]      (default: list-build/release/release-380.db, the database that went live on 9 Dec 2026)
//   writes list-build/complete/minitude-gems-review.html
const fs = require('fs')
const path = require('path')
const { createRequire } = require('module')
const req = createRequire(path.join(__dirname, '..', '..', '..', '..', 'packages', 'server', 'package.json'))
const Database = req('better-sqlite3')

const LB = path.join(__dirname, '..', '..', '..', '..', '..', 'list-build')
const DB = process.argv[2] ?? path.join(LB, 'release', 'release-380.db')
const OUT = path.join(LB, 'complete', 'minitude-gems-review.html')
const TIER = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic']
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const db = new Database(DB, { readonly: true })
const rows = db.prepare(`SELECT q.id, q.category, q.prompt, q.general, g.description, g.answer_norm, a.name, a.tier
  FROM gems g JOIN questions q ON q.id = g.question_id JOIN answers a ON a.question_id = g.question_id AND a.norm = g.answer_norm
  ORDER BY q.general DESC, q.category, q.prompt`).all()
const spell = db.prepare("SELECT norm FROM spellings WHERE question_id = ? AND canon_norm = ? AND verdict = 'valid' AND source = 'alias' LIMIT 6")
const count = db.prepare('SELECT tier, COUNT(*) AS n FROM answers WHERE question_id = ? GROUP BY tier')
const mythic = db.prepare('SELECT name FROM answers WHERE question_id = ? AND tier = 5 AND norm <> ? ORDER BY times_given DESC, name')
// the tier each hand-picked SG gem had in its list before the release raised it to Mythic
const sgTier = (id, name) => {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(LB, 'complete', 'sg', 'final', id + '.json'), 'utf8'))
    return j.answers.find((a) => a.name.toLowerCase() === name.toLowerCase())?.tier ?? null
  } catch { return null }
}

const card = (r) => {
  const tiers = Object.fromEntries(count.all(r.id).map((c) => [c.tier, c.n]))
  const all = mythic.all(r.id, r.answer_norm).map((m) => m.name)
  const step = Math.max(1, Math.floor(all.length / 12))
  const alts = all.filter((_, i) => i % step === 0).slice(0, 12)
  const before = r.general ? null : sgTier(r.id, r.name)
  const raised = before !== null && before < 5 ? `<span class="raised">was ${TIER[before]} in its list, raised to Mythic</span>` : ''
  const exception = r.tier !== 5 ? `<span class="raised">stored ${TIER[r.tier]} (your exception)</span>` : ''
  const others = spell.all(r.id, r.answer_norm).map((s) => s.norm).filter((s) => s !== r.answer_norm)
  return `<article class="gem" data-id="${esc(r.id)}" data-q="${esc((r.prompt + ' ' + r.name + ' ' + r.category).toLowerCase())}">
  <div class="top"><span class="cat">${esc(r.category)}</span><span class="qid">${esc(r.id)}</span></div>
  <h3>${esc(r.prompt)}</h3>
  <p class="ans">&#9670; ${esc(r.name)} ${raised}${exception}</p>
  <p class="desc">${esc(r.description || '(no description)')}</p>
  ${others.length ? `<p class="small">Also accepted as: ${others.map(esc).join(', ')}</p>` : ''}
  <p class="small">${(tiers[5] ?? 0).toLocaleString('en-GB')} Mythic answers of ${Object.values(tiers).reduce((a, b) => a + b, 0).toLocaleString('en-GB')}. Others you could pick: ${alts.map(esc).join(' · ') || '(none)'}</p>
  <div class="review"><label><input type="radio" name="v-${esc(r.id)}" value="ok"> OK</label><label><input type="radio" name="v-${esc(r.id)}" value="change"> CHANGE</label>
  <input class="note" type="text" placeholder="note, or the gem you would rather have"></div>
</article>`
}
const section = (title, list) => `<h2 id="${title.startsWith('General') ? 'general' : 'sg'}">${esc(title)} <span class="n">${list.length} gems</span></h2>\n${list.map(card).join('\n')}`
const general = rows.filter((r) => r.general), sg = rows.filter((r) => !r.general)

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Minitude gems review</title><style>
body{font:15px/1.45 system-ui,sans-serif;margin:0;background:#14121c;color:#e8e4f4}
header{position:sticky;top:0;background:#1d1a2a;padding:10px 18px;border-bottom:1px solid #3a3550;display:flex;gap:12px;flex-wrap:wrap;align-items:center;z-index:2}
header h1{font-size:18px;margin:0 12px 0 0}header a{color:#c9b8ff}
input[type=search]{padding:6px 10px;border-radius:6px;border:1px solid #4a4466;background:#100e17;color:inherit;min-width:220px}
button{padding:6px 12px;border-radius:6px;border:0;background:#7c5cff;color:#fff;cursor:pointer}
#tally{color:#b9b2d4;font-size:13px}
main{max-width:980px;margin:0 auto;padding:10px 18px 60px}
h2{margin:28px 0 10px;color:#ffd84a}h2 .n{font-size:14px;color:#b9b2d4;font-weight:normal}
.gem{background:#1d1a2a;border:1px solid #2f2a44;border-radius:10px;padding:12px 14px;margin:10px 0}
.gem.ok{border-color:#3f9e64}.gem.change{border-color:#d9822b}
.top{display:flex;justify-content:space-between;font-size:12px;color:#9a93b6}
h3{margin:4px 0 6px;font-size:16px}
.ans{margin:0;font-size:18px;font-weight:700;background:linear-gradient(90deg,#ff6b6b,#ffd84a,#6bff9e,#6bc6ff,#c96bff);-webkit-background-clip:text;background-clip:text;color:transparent}
.raised{font-size:12px;font-weight:normal;color:#ffb35c;-webkit-text-fill-color:#ffb35c;margin-left:8px}
.desc{margin:4px 0}.small{margin:4px 0;font-size:13px;color:#b9b2d4}
.review{display:flex;gap:14px;align-items:center;margin-top:8px;flex-wrap:wrap}
.note{flex:1;min-width:200px;padding:5px 8px;border-radius:6px;border:1px solid #4a4466;background:#100e17;color:inherit}
</style></head><body>
<header><h1>Minitude gems review</h1><a href="#general">General (${general.length})</a><a href="#sg">For Singaporeans (${sg.length})</a>
<input type="search" id="find" placeholder="search questions and gems"><button id="copy">Copy my notes</button><span id="tally"></span></header>
<main>
<p class="small">Every question hides one gem: a very obscure answer worth 120 points. These are the ${rows.length} gems that are live. Mark each OK or CHANGE and write a note (for a change, the answer you would rather have: the "others you could pick" are some of the question's other Mythic answers). Your marks are kept in this browser. When you are done, press <b>Copy my notes</b> and paste them into the chat.</p>
${section('General', general)}
${section('For Singaporeans :)', sg)}
</main>
<script>
var KEY='minitude-gems-review';var S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}tally()}
function tally(){var ok=0,ch=0;for(var k in S){if(S[k].v==='ok')ok++;if(S[k].v==='change')ch++}document.getElementById('tally').textContent=ok+' OK, '+ch+' to change, '+(${rows.length}-ok-ch)+' not marked'}
document.querySelectorAll('.gem').forEach(function(g){var id=g.dataset.id,s=S[id]||{};var note=g.querySelector('.note');
 if(s.v){g.querySelector('input[value='+s.v+']').checked=true;g.classList.add(s.v)}if(s.n)note.value=s.n;
 g.querySelectorAll('input[type=radio]').forEach(function(r){r.addEventListener('change',function(){S[id]=S[id]||{};S[id].v=r.value;g.classList.remove('ok','change');g.classList.add(r.value);save()})});
 note.addEventListener('input',function(){S[id]=S[id]||{};S[id].n=note.value;save()})});
document.getElementById('find').addEventListener('input',function(e){var t=e.target.value.toLowerCase().trim();document.querySelectorAll('.gem').forEach(function(g){g.style.display=!t||g.dataset.q.indexOf(t)>=0?'':'none'})});
document.getElementById('copy').addEventListener('click',function(){var lines=[];document.querySelectorAll('.gem').forEach(function(g){var s=S[g.dataset.id];if(!s||(!s.v&&!s.n))return;
 lines.push(g.dataset.id+' ['+(s.v||'-').toUpperCase()+'] '+g.querySelector('.ans').firstChild.textContent.replace(/^\\W+/,'').trim()+(s.n?' :: '+s.n:''))});
 var text=lines.length?lines.join('\\n'):'(no marks yet)';
 (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(function(){alert(lines.length+' lines copied')},function(){prompt('Copy this:',text)})});
tally();
</script></body></html>`
fs.writeFileSync(OUT, html)
console.log(rows.length, 'gems ->', OUT, (fs.statSync(OUT).size / 1e3).toFixed(0), 'kB')
