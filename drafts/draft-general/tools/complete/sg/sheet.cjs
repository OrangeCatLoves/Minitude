// The review sheet of the "For Singaporeans :)" candidate questions: wording, rules, how many answers each has (after a light clean-up),
// where they come from, 40 samples, and a tick box per question with a "Copy my picks" button.
//   node sheet.cjs      writes list-build/complete/sg/review.html
const fs = require('fs'), path = require('path')
const DIR = 'C:/Users/weibi/minitude/list-build/complete/sg'
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const load = (id) => JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8'))
const merge = (...ids) => [...new Map(ids.flatMap(load).map((n) => [n.toLowerCase(), n])).values()]
// light clean-ups (the real build filters properly, with each question's rules)
const C = {
  school: (n) => /(primary|secondary|school|college|institut|polytechnic|universit|\bITE\b|academy|high\b|junior|kindergarten|montessori|convent|seminary)/i.test(n) && !/^(blk|block)\b|\bhall\b|lecture|block [a-z0-9]+$|car ?park|canteen/i.test(n),
  park: (n) => /(park|garden|reserve|connector|green|wetland|forest|nature|grove|hill|beach|reservoir|trail)/i.test(n) && !/residents|\bRC\b|playground|car ?park|fitness|community garden/i.test(n),
  mall: (n) => !/\b(final|cup|festival|award)\b|^blk\b/i.test(n),
  company: (n) => !/(school|college|polytechnic|university|library|ministry|board|council|authority|hospital|church|temple|mosque|institute|centre for|faculty|department)/i.test(n),
  condo: (n) => !/(hall of residence|^blk|^block|hostel|dormitory|^house$|^green house$|\bhdb\b)/i.test(n),
  food: (n) => !/(stock exchange|company|restaurant|airlines|^list of|cuisine|brand|^singapore$)/i.test(n),
  bus: (n) => /^[A-Z]{0,3}\d{1,3}[A-Za-z]?$/.test(n),
}
const Q = [
  { id: 'sg-road', prompt: 'Name a road or street in Singapore.', rules: 'Any named road, street, avenue, drive, lorong, jalan, link or expressway in Singapore (Orchard Road, Lorong 6 Toa Payoh, Jalan Besar, PIE).', src: 'OpenStreetMap', names: load('sg-road'), rec: 'strong' },
  { id: 'sg-neighbourhood', prompt: 'Name a neighbourhood, estate or town in Singapore.', rules: 'Any HDB town, planning area, estate, kampung or neighbourhood (Ang Mo Kio, Tiong Bahru, Holland Village, Kampong Glam, Punggol).', src: 'OpenStreetMap places + Wikidata', names: load('sg-neighbourhood'), rec: 'strong' },
  { id: 'sg-mrt', prompt: 'Name an MRT or LRT station.', rules: 'Any MRT or LRT station in Singapore, open, being built or announced (Dhoby Ghaut, Jurong East, Punggol Coast, Fernvale).', src: 'Wikidata; the live question "Name an MRT station in Singapore" (214) moves here and gains LRT', names: load('sg-mrt'), rec: 'strong' },
  { id: 'sg-bus-service', prompt: 'Name a bus service number in Singapore.', rules: 'Any public bus service number, with its letter if it has one (14, 190, 7B, 858, NR5, CT18).', src: 'OpenStreetMap bus routes', names: load('sg-bus-service').filter(C.bus), rec: 'strong (a fun one: every number counts, the rare ones score most)' },
  { id: 'sg-hawker-centre', prompt: 'Name a hawker centre, market or food centre in Singapore.', rules: 'Any hawker centre, food centre, wet market, food court or coffee shop with a name (Maxwell, Lau Pa Sat, Old Airport Road, Tekka Centre, Chomp Chomp).', src: 'OpenStreetMap food courts and markets', names: load('sg-hawker-centre'), rec: 'strong' },
  { id: 'sg-food', prompt: 'Name a dish, snack or drink you can get in Singapore.', rules: 'Any local dish, hawker food, kueh, dessert, snack or drink (chicken rice, laksa, kaya toast, chwee kueh, bandung, teh tarik).', src: 'Wikipedia\'s Singaporean cuisine categories in every language', names: load('sg-food').filter(C.food), rec: 'strong (the most Singaporean of all)' },
  { id: 'sg-mall', prompt: 'Name a shopping mall in Singapore.', rules: 'Any shopping mall, centre or complex in Singapore (ION Orchard, VivoCity, Jurong Point, Peninsula Plaza, Sim Lim Square).', src: 'Wikidata + OpenStreetMap', names: load('sg-mall').filter(C.mall), rec: 'strong' },
  { id: 'sg-school', prompt: 'Name a school in Singapore.', rules: 'Any primary or secondary school, junior college, polytechnic, ITE, university or international school, current or former (Raffles Institution, Nanyang Primary, Temasek Poly, NUS).', src: 'OpenStreetMap + Wikidata', names: merge('sg-school').filter(C.school), rec: 'strong (everyone has their own school)' },
  { id: 'sg-park', prompt: 'Name a park or nature reserve in Singapore.', rules: 'Any park, garden, nature reserve, park connector or reservoir park (Bishan-Ang Mo Kio Park, Gardens by the Bay, MacRitchie, Sungei Buloh, East Coast Park).', src: 'OpenStreetMap', names: load('sg-park').filter(C.park), rec: 'strong' },
  { id: 'sg-condo', prompt: 'Name a condominium in Singapore.', rules: 'Any condominium or private estate (The Sail, Reflections at Keppel Bay, d\'Leedon, Costa Del Sol). HDB flats do not count.', src: 'OpenStreetMap', names: load('sg-condo').filter(C.condo), rec: 'maybe (deep, but OpenStreetMap also names HDB estates and buildings: needs the most cleaning)' },
  { id: 'sg-worship', prompt: 'Name a temple, mosque, church or other place of worship in Singapore.', rules: 'Any named place of worship (Thian Hock Keng, Sultan Mosque, Sri Mariamman Temple, St Andrew\'s Cathedral, Kong Meng San).', src: 'OpenStreetMap', names: load('sg-worship'), rec: 'strong' },
  { id: 'sg-hotel', prompt: 'Name a hotel in Singapore.', rules: 'Any hotel in Singapore (Raffles Hotel, Marina Bay Sands, Fullerton, Hotel 81).', src: 'OpenStreetMap', names: load('sg-hotel'), rec: 'maybe (deep, but less about Singaporean life)' },
  { id: 'sg-island', prompt: 'Name an island of Singapore.', rules: 'Any island, islet, shoal or reef of Singapore (Sentosa, Pulau Ubin, Pulau Tekong, St John\'s Island, Pedra Branca).', src: 'Wikidata', names: load('sg-island'), rec: 'maybe (132 with shoals and reefs; about 60 islands alone)' },
  { id: 'sg-landmark', prompt: 'Name a landmark or tourist attraction in Singapore.', rules: 'Any attraction, museum, monument or landmark (Merlion, Marina Bay Sands, Haw Par Villa, Singapore Zoo, National Gallery).', src: 'OpenStreetMap + Wikidata', names: load('sg-landmark'), rec: 'maybe (deep but mixed: needs cleaning)' },
  { id: 'sg-famous-person', prompt: 'Name a famous Singaporean.', rules: 'Any Singaporean (citizen, past or present) well enough known to have a Wikipedia article in some language: leaders, artists, athletes, scientists (Lee Kuan Yew, JJ Lin, Joseph Schooling).', src: 'Wikidata', names: load('sg-famous-person'), rec: 'strong' },
  { id: 'sg-celebrity', prompt: 'Name a Singaporean singer, actor or actress.', rules: 'Any Singaporean singer, rapper, actor or actress (JJ Lin, Stefanie Sun, Fann Wong, Gurmit Singh, Taufik Batisah).', src: 'Wikidata', names: merge('sg-singer', 'sg-actor'), rec: 'strong' },
  { id: 'sg-politician', prompt: 'Name a Singaporean politician.', rules: 'Any Singaporean politician, past or present: Members of Parliament, ministers, presidents (Lee Kuan Yew, Lawrence Wong, Pritam Singh, Halimah Yacob).', src: 'Wikidata', names: load('sg-politician'), rec: 'strong' },
  { id: 'sg-athlete', prompt: 'Name a Singaporean athlete.', rules: 'Any Singaporean sportsperson, past or present (Joseph Schooling, Loh Kean Yew, Feng Tianwei, Fandi Ahmad, Yip Pin Xiu).', src: 'Wikidata', names: load('sg-athlete'), rec: 'strong' },
  { id: 'sg-tv', prompt: 'Name a Singaporean TV show or Mediacorp drama.', rules: 'Any TV series, drama, sitcom or show made in Singapore (Phua Chu Kang, The Little Nyonya, Under One Roof, Ah Boys to Men series).', src: 'Wikidata', names: load('sg-tv'), rec: 'strong' },
  { id: 'sg-film', prompt: 'Name a Singaporean film.', rules: 'Any film made in Singapore (Ah Boys to Men, Money No Enough, I Not Stupid, Ilo Ilo). Crazy Rich Asians is American, so it does not count.', src: 'Wikidata', names: load('sg-film'), rec: 'maybe (316, many little-known)' },
  { id: 'sg-company', prompt: 'Name a Singaporean company or brand.', rules: 'Any company or brand founded or based in Singapore (Singapore Airlines, DBS, Ya Kun, Charles & Keith, Tiger Beer, Grab).', src: 'Wikidata', names: load('sg-company').filter(C.company), rec: 'strong' },
]
const WEAK = [['Name a Singaporean song or National Day song.', '5 in Wikidata: too few without typing the list by hand'], ['Name a bus interchange in Singapore.', '61'], ['Name a Singaporean singer (alone).', '121: better combined with actors'], ['Name a Singlish word or phrase / Name a kopitiam drink order.', 'no ready-made source: I would type the list by hand (a few hundred Singlish words; about 100 drink orders such as kopi-o kosong, teh-c siew dai, milo dinosaur). Say if you want these.']]
const sample = (a) => { const s = a.filter((_, i) => i % Math.max(1, Math.floor(a.length / 40)) === 0); return s.slice(0, 40) }
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>For Singaporeans :) candidate questions</title><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font:15px/1.5 system-ui,sans-serif;background:#f6f5f2;margin:0;color:#222}main{max-width:1000px;margin:auto;padding:24px}
section{background:#fff;border-radius:10px;padding:14px 20px;margin:14px 0;box-shadow:0 1px 3px #0002}h1{margin:0 0 6px}h2{font-size:18px;margin:0 0 4px;display:flex;gap:10px;align-items:baseline}
.n{margin-left:auto;font-size:15px;color:#555}.n b{color:#000;font-size:18px}.rules{color:#333;margin:2px 0}.small{font-size:13px;color:#555}.eg{font-size:13px;color:#333}
.strong{color:#2e7d32}.maybe{color:#b26a00}label{cursor:pointer}input[type=checkbox]{transform:scale(1.3);margin-right:6px}button{font-size:15px;padding:6px 14px}</style></head><body><main>
<h1>For Singaporeans :) the candidate questions</h1>
<p>Draft, 8 December 2026. ${Q.length} questions about Singapore that each have hundreds or thousands of real answers. The counts are after a light clean-up; the real build checks every answer against the question's rules. <b>Tick the ones you want</b>, change any wording you like, then press the button and paste what it copies to me.</p>
<p><button id="copy">Copy my picks</button> <span id="done"></span></p>
${Q.map((q) => `<section><h2><label><input type="checkbox" data-p="${esc(q.prompt)}">${esc(q.prompt)}</label><span class="n"><b>${q.names.length.toLocaleString('en-GB')}</b> answers</span></h2>
<p class="rules">${esc(q.rules)}</p><p class="small">From: ${esc(q.src)}. My view: <span class="${q.rec.startsWith('strong') ? 'strong' : 'maybe'}">${esc(q.rec)}</span></p>
<p class="eg">${esc(sample(q.names).join(' · '))}</p></section>`).join('\n')}
<section><h2>Left out (too few answers, or no source)</h2><ul>${WEAK.map(([p, w]) => `<li>${esc(p)}: ${esc(w)}</li>`).join('')}</ul></section>
<p class="small">Rarity would work as everywhere else: the best-known answers (Orchard Road, chicken rice, Lee Kuan Yew) are Common, the obscure ones Mythic. Sources: OpenStreetMap (ODbL), Wikidata (CC0), Wikipedia through PetScan.</p>
</main><script>
document.getElementById('copy').addEventListener('click', function () {
  var p = [].map.call(document.querySelectorAll('input:checked'), function (c) { return c.getAttribute('data-p') });
  navigator.clipboard.writeText('FOR SINGAPOREANS, PICKED (' + p.length + '):\\n' + p.join('\\n')).then(function () { document.getElementById('done').textContent = 'Copied ' + p.length + '.' });
});
</script></body></html>`
fs.writeFileSync(path.join(DIR, 'review.html'), html)
for (const q of Q) console.log(q.id.padEnd(22), q.names.length)
