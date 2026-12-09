// The review sheet of the four pilot answer lists (PLAN.md, step "pilot four first"): before and after, rarity, sources, coverage by
// country, checks, a search over every new list, the OpenStreetMap candidates to tick, and the everyday-words test.
//   node pilot-sheet.cjs     writes list-build/complete/pilot/index.html and pilot/data/*.js (outside the repository: the lists are big)
const fs = require('fs'), path = require('path')
const OUT = 'C:/Users/weibi/minitude/list-build/complete'
const DIR = path.join(OUT, 'pilot')
fs.mkdirSync(path.join(DIR, 'data'), { recursive: true })
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const TIERS = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Legendary', 'Mythic']
const COLORS = ['#9aa0a6', '#4caf50', '#2196f3', '#9c27b0', '#ff9800', '#e91e63']
const fmt = (n) => n.toLocaleString('en-GB')

const PILOTS = [
  { id: 'misc-retail-chain', prompt: 'Name a retail chain or supermarket.', today: 238,
    how: 'Wikidata (every retail chain, and every business in the retail industry, no fame cut-off), the Name Suggestion Index (the brand list OpenStreetMap mappers use, 7,463 shop brands by country), OpenStreetMap (brands on two or more shops in the 137 countries the others barely cover). Restaurants, cafés, fuel stations, banks, malls and online-only shops left out.',
    misses: 'SM Supermarket, Tienda Inglesa and Hiper Tottus are not on it under those names (SM Markets and Tottus are). Jumia is left out on purpose (online only).' },
  { id: 'places-mountain', prompt: 'Name a mountain.', today: 1183,
    how: 'GeoNames (every named mountain, peak, volcano and nunatak on Earth, 478,450 of them, with their local names in Latin letters), Wikidata through QLever (503,705 mountains and volcanoes that have an article in some Wikipedia, names in 16 languages), and every answer of the four mountain questions today (world, Switzerland, Japan, United States). Hills and ranges left out, as the question says.',
    misses: 'Bukit Timah Hill is left out because it is a hill (the question\'s rules leave hills out: your call). Mulanje is filed as a massif. Galdhøpiggen IS on it (my check typed it without the ø).' },
  { id: 'food-street-food', prompt: 'Name a street food.', today: 207,
    how: 'Wikidata (everything filed as street food or a kind of it), and Wikipedia\'s "Street food" category in all 41 languages that have one, three levels down (Street food in Indonesia, in Nigeria, in Mexico ...), read through PetScan, then kept only if Wikidata says it is a dish, snack, sweet, bread, pastry or drink and NOT an ingredient, sauce, spice, fruit or species. Brands and video-game recipes left out.',
    misses: 'Som tam (on it as "green papaya salad", without the Thai name), Ful medames, Puff-puff, Mandazi, Mishkaki, Pierogi, Poffertjes, Isaw, Haggis pakora and Suya are missing: they are sold on streets but no Wikipedia files them under street food. See decision 3.' },
  { id: 'music-singer', prompt: 'Name a singer.', today: 1290,
    how: 'Wikidata through QLever: every person whose occupation is singer or any kind of singer (pop, opera, playback, qawwali, dangdut ...), rapper or singer-songwriter, with an article in at least one Wikipedia; names in 17 languages including Hausa and Yoruba; the surname alone counts for the best-known person with that surname.',
    misses: 'Rhoma Irama is missing (filed as a musician, not a singer: one more occupation to add). Yothu Yindi is a band, so leaving it out is right.' },
]

// the everyday-words test (packages/server/src/match.ts fuzzyFind, the live matcher, on 98 everyday English words; 7 Dec 2026)
const WORDS = [
  { q: 'Name a singer.', outright: 65, asked: 7, ex: 'apple = Fiona Apple, summer = Donna Summer, rice = Damien Rice, ocean = Frank Ocean, money = Eddie Money, church = Charlotte Church, dog = Wax (a nickname), doctor = Beenie Man (a nickname), moon = Rag\'n\'Bone Man' },
  { q: 'Name a mountain.', outright: 25, asked: 10, ex: 'paris, elephant, car, plane, rainbow, castle (Castle Mountain), star (Star Peak), table (a peak in Fiji also called Table), music (Mušić); "Did you mean": london → Londo, money → The Monkey' },
  { q: 'Name a retail chain or supermarket.', outright: 17, asked: 22, ex: 'apple = Apple Store, cat = a tractor dealer\'s short name, house, castle, island, planet, star; "Did you mean": watch → SM Cinema' },
  { q: 'Name a street food.', outright: 2, asked: 14, ex: 'pizza (right), galaxy = a chocolate bar; "Did you mean": salt → salad, plate → pâté' },
]

let body = ''
const summary = []
for (const p of PILOTS) {
  const a = JSON.parse(fs.readFileSync(path.join(OUT, p.id, 'answers.json'), 'utf8'))
  const cov = JSON.parse(fs.readFileSync(path.join(OUT, p.id, 'coverage.json'), 'utf8'))
  const report = fs.readFileSync(path.join(OUT, p.id, 'report.txt'), 'utf8')
  const checks = (report.match(/^checks: (.*)$/m)?.[1] ?? '').split(', ').filter(Boolean).map((c) => ({ name: c.replace(/ (yes|NO)$/, ''), ok: / yes$/.test(c) }))
  const tiers = TIERS.map((_, t) => a.filter((x) => x.tier === t))
  const src = {}
  for (const x of a) for (const s of x.sources) { const k = s.replace(/ .*/, '').replace(/^wikidata.*/, 'wikidata'); src[k] = (src[k] ?? 0) + 1 }
  const none = cov.filter((c) => !c.n), withAny = cov.length - none.length
  summary.push({ p, n: a.length, withAny, cov: cov.length, ok: checks.filter((c) => c.ok).length, checks: checks.length })
  // data for the search: [name, tier, a few other names, countries]
  const maxAlias = a.length > 100000 ? 3 : 8
  fs.writeFileSync(path.join(DIR, 'data', p.id + '.js'), `DATA[${JSON.stringify(p.id)}]=` + JSON.stringify(a.map((x) => [x.name, x.tier, x.aliases.slice(0, maxAlias).join(' | '), x.countries.slice(0, 6).join(' ')])) + ';\n')
  const sample = (list, n) => { const s = [...list]; for (let i = s.length - 1; i > 0; i--) { const j = (i * 7919 + 13) % (i + 1); [s[i], s[j]] = [s[j], s[i]] } return s.slice(0, n) }
  body += `<section id="${p.id}"><h2>${esc(p.prompt)} <span class="n">${fmt(p.today)} today → <b>${fmt(a.length)}</b></span></h2>
<p class="how">${esc(p.how)}</p>
<div class="bars">${tiers.map((t, i) => `<span class="tier" style="--c:${COLORS[i]}">${TIERS[i]} <b>${fmt(t.length)}</b></span>`).join('')}</div>
<p class="small">Found through: ${Object.entries(src).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${esc(k)} ${fmt(v)}`).join(' · ')}. An answer found by several sources counts under each.</p>
<details open><summary>The best-known answers of each rarity</summary><div class="tiers">${tiers.map((t, i) => `<div><h4 style="color:${COLORS[i]}">${TIERS[i]}</h4><p>${esc((i === 5 ? sample(t, 60) : t.slice(0, 40)).map((x) => x.name).join(' · '))}${i === 5 ? ' <i>(60 at random)</i>' : ''}</p></div>`).join('')}</div></details>
<details><summary>Coverage: ${withAny} of ${cov.length} countries and territories have at least one answer</summary>
<p class="small">Countries and territories with NONE: ${esc(none.map((c) => c.country).join(', ')) || 'none'}</p>
<div class="chips">${cov.filter((c) => c.n).sort((x, y) => x.n - y.n).map((c) => `<span class="chip${c.n <= 3 ? ' thin' : ''}">${esc(c.country)} <b>${fmt(c.n)}</b></span>`).join('')}</div></details>
<details><summary>My checks: ${checks.filter((c) => c.ok).length} of ${checks.length} on the list</summary>
<p>${checks.map((c) => `<span class="${c.ok ? 'yes' : 'no'}">${esc(c.name)}</span>`).join(' ')}</p><p class="small">${esc(p.misses)}</p></details>
<div class="search"><input data-q="${p.id}" placeholder="Search all ${fmt(a.length)} answers (any part of a name, accents ignored)"><ol data-for="${p.id}"></ol></div>
</section>\n`
}

// OpenStreetMap candidates for retail: names only OpenStreetMap knows, for ticking
const cand = JSON.parse(fs.readFileSync(path.join(OUT, 'misc-retail-chain', 'osm-candidates.json'), 'utf8'))
const candHtml = `<section id="candidates"><h2>Decision 2: shop names only OpenStreetMap knows (${cand.length})</h2>
<p>In the 137 countries the other sources barely cover, these names are on several shops. About half are real chains (Lucky Dollar, Zamzam Markets, Shoa Supermarket, Hardware Haus) and half are descriptions or shop mottos ("duka la vyakula" is Swahili for "food shop"; "Dieu Devant" is a Haitian shop motto). <b>Tick the real chains</b>, then press the button and paste what it copies to me. Nothing here is on the list yet.</p>
<p><button id="copyc">Copy my ticks</button> <span id="copied"></span></p>
<table class="cand"><tr><th></th><th>Name</th><th>Shops</th><th>Countries</th></tr>${cand.map((c, i) => `<tr><td><input type="checkbox" data-name="${esc(c.name)}" id="c${i}"></td><td><label for="c${i}">${esc(c.name)}</label></td><td>${c.shops}</td><td>${esc(c.countries.join(' '))}</td></tr>`).join('')}</table></section>`

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Minitude: four complete answer lists (pilot)</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font:15px/1.5 system-ui,sans-serif;margin:0;background:#f6f5f2;color:#222}
main{max-width:1100px;margin:auto;padding:24px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:20px;margin:0 0 8px}h4{margin:6px 0 2px}
section{background:#fff;border-radius:10px;padding:18px 22px;margin:18px 0;box-shadow:0 1px 3px #0002}
.n{font-weight:400;color:#555;font-size:16px}.n b{color:#000}
.how,.small{color:#444}.small{font-size:13px}
table{border-collapse:collapse;width:100%}td,th{padding:5px 8px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}
.bars{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.tier{border-left:6px solid var(--c);background:#f3f3f3;padding:3px 10px;border-radius:4px}
.tiers p{margin:0 0 6px;font-size:13px}
details{margin:8px 0}summary{cursor:pointer;font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:4px}.chip{font-size:12px;background:#eef5ee;padding:1px 6px;border-radius:3px}.chip.thin{background:#fdeaea}
.yes::before{content:"✓ ";color:#2e7d32}.no{color:#c62828;font-weight:600}.no::before{content:"✗ "}
.yes,.no{display:inline-block;margin-right:10px;font-size:13px}
.search input{width:100%;padding:8px;font-size:15px;box-sizing:border-box;margin-top:8px}
.search ol{font-size:13px;max-height:320px;overflow:auto;margin:6px 0}
.decide{background:#fff8e1;border:2px solid #f0c000}
.decide li{margin:8px 0}
.cand td{font-size:13px;padding:2px 8px}
</style></head><body><main>
<h1>Four complete answer lists: the pilot</h1>
<p>Draft, 7 December 2026. Nothing here is in the game yet. These four questions test the method before I do the other 314 General questions. Every answer of today's lists is kept.</p>
<section><h2>The four lists</h2><table><tr><th>Question</th><th>Today</th><th>New</th><th>Countries with at least one answer</th><th>My checks on it</th></tr>
${summary.map((s) => `<tr><td><a href="#${s.p.id}">${esc(s.p.prompt)}</a></td><td>${fmt(s.p.today)}</td><td><b>${fmt(s.n)}</b></td><td>${s.withAny} of ${s.cov}</td><td>${s.ok} of ${s.checks}</td></tr>`).join('')}</table>
<p class="small">Rarity is by measured fame (how often the thing's Wikipedia pages are read, in every language): the best-known 10 are Common, the next 20 Uncommon, then 40 Rare, 80 Exotic, 160 Legendary, and everything after that Mythic, as today. So almost all of the new answers are Mythic (100 points).</p></section>

<section class="decide"><h2>What I need you to decide</h2><ol>
<li><b>Everyday words.</b> Big lists accept ordinary words because something somewhere is called that. I typed 98 everyday words ("apple", "summer", "table", "car" ...) into the four new lists with the game's own matcher:
<table><tr><th>Question</th><th>Accepted outright</th><th>"Did you mean ...?"</th><th>Examples</th></tr>${WORDS.map((w) => `<tr><td>${esc(w.q)}</td><td><b>${w.outright}</b></td><td>${w.asked}</td><td class="small">${esc(w.ex)}</td></tr>`).join('')}</table>
<p>My recommendation: <b>a single everyday word counts only when it is the name of a well-known answer</b> (Common to Legendary, the best-known 310), so "Summer" stays out of singers unless Donna Summer is that famous, while "Rihanna", "Elbrus" and "Naivas" (not everyday words) count however obscure. Full names always count ("Donna Summer", "Table Mountain", "Mount Paris"). A surname alone counts for the best-known 310 people only, as today, and nicknames from Wikidata ("Dog" for Wax) count only when they are not everyday words. The alternative is to accept them all: the most inclusive, but nearly anything typed would score.</p></li>
<li><b>Retail: the OpenStreetMap names</b> at the bottom of this page: tick the real chains.</li>
<li><b>Street food: how wide?</b> Today the list is what Wikipedia files under street food (1,372). Mandazi, Pierogi, Puff-puff and Ful medames are sold on streets but not filed that way. Either keep it to what is filed as street food (strict, a few gaps), or also count every snack and fried or grilled dish of every cuisine (no gaps, but "spaghetti" and "sushi" would count too).</li>
<li><b>Mountains: hills.</b> The question's rules leave hills out, so Bukit Timah Hill (Singapore's highest point), Vaalserberg (the Netherlands') and Møllehøj (Denmark's) are not answers. Should a country's highest point always count, even when it is a hill?</li>
</ol>
<p class="small">Also for later: the game's typo search takes about 2 seconds a guess on the mountain list (445,000 names). That gets a faster index before any of this goes live, as planned.</p></section>
${body}
${candHtml}
<section><h2>Sources</h2><p class="small">Wikidata (CC0) through its query service and through QLever (University of Freiburg). Wikipedia categories in every language through PetScan. GeoNames (CC BY 4.0). The Name Suggestion Index (BSD). OpenStreetMap (ODbL). Fame: QRank (page views in every language). The "Sources" line on the About page will credit them.</p></section>
</main>
${PILOTS.map((p) => `<script src="data/${p.id}.js"></script>`).join('')}
<script>
var DATA = window.DATA || {};
</script>
<script>
(function () {
  var TIERS = ${JSON.stringify(TIERS)};
  var fold = function (s) { return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase() };
  var cache = {};
  document.querySelectorAll('.search input').forEach(function (inp) {
    var id = inp.getAttribute('data-q'), ol = document.querySelector('ol[data-for="' + id + '"]');
    inp.addEventListener('input', function () {
      var q = fold(inp.value.trim()); while (ol.firstChild) ol.removeChild(ol.firstChild);
      if (q.length < 2) return;
      var rows = DATA[id] || [];
      if (!cache[id]) cache[id] = rows.map(function (r) { return fold(r[0] + ' | ' + r[2]) });
      var hits = 0;
      for (var i = 0; i < rows.length && hits < 200; i++) if (cache[id][i].indexOf(q) >= 0) {
        var li = document.createElement('li'); var r = rows[i];
        li.textContent = r[0] + '  [' + TIERS[r[1]] + ']' + (r[3] ? '  ' + r[3] : '') + (r[2] ? '  (also: ' + r[2] + ')' : '');
        ol.appendChild(li); hits++;
      }
      if (!hits) { var li = document.createElement('li'); li.textContent = 'Not on the list.'; ol.appendChild(li) }
    });
  });
  document.getElementById('copyc').addEventListener('click', function () {
    var names = [].map.call(document.querySelectorAll('.cand input:checked'), function (c) { return c.getAttribute('data-name') });
    var text = 'REAL CHAINS (' + names.length + '):\\n' + names.join('\\n');
    navigator.clipboard.writeText(text).then(function () { document.getElementById('copied').textContent = 'Copied ' + names.length + ' names.' });
  });
})();
</script></body></html>`
fs.writeFileSync(path.join(DIR, 'index.html'), html.replace('<script src="data/', '<script>var DATA = {};</script><script src="data/'))
console.log('wrote', path.join(DIR, 'index.html'))
for (const s of summary) console.log(s.p.id, s.n, s.withAny + '/' + s.cov, s.ok + '/' + s.checks)
