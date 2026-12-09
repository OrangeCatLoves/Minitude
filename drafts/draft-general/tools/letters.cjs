// The "Name a country with the letter X in its name" questions (the owner, 4 Dec 2026): one per letter found in at least 30 country names
// (A, B, C, D, E, G, H, I, L, M, N, O, R, S, T, U), in Places and in General.
// Built from the LIVE "Name a country." question (places-country): the same 201 countries, the same rarities, every spelling it already accepts.
// A country counts for a letter when its usual English name or a common other name has the letter (Czech Republic counts for R, Burma for B,
// Holland for H): as lax as possible without formal titles ("Republic of ...", "Kingdom of ...", which would let almost every country count for
// B, C, L, P and U). Any accepted spelling of a country that counts is accepted (the owner: "as lax as possible").
//   node drafts/draft-general/tools/letters.cjs   (reads list-build/sheet/live-snapshot.db, writes list-build/letters/bank.json + gems.json)
const fs = require('fs'), path = require('path')
const Database = require(path.join(__dirname, '..', '..', '..', 'packages', 'server', 'node_modules', 'better-sqlite3'))
const SNAP = 'C:/Users/weibi/minitude/list-build/sheet/live-snapshot.db'
const OUT = 'C:/Users/weibi/minitude/list-build/letters'
const LETTERS = 'ABCDEGHILMNORSTU'.split('')

/** the names a country counts by (its usual English name and common other names; no formal titles) */
const NAMES = {
  "People's Republic of China": ['China'],
  'Kingdom of Denmark': ['Denmark'],
  'Kingdom of the Netherlands': ['Netherlands', 'Holland'],
  'The Bahamas': ['Bahamas'],
  'The Gambia': ['Gambia'],
  'Federated States of Micronesia': ['Micronesia'],
  'Republic of the Congo': ['Republic of the Congo', 'Congo', 'Congo-Brazzaville'],
  'Democratic Republic of the Congo': ['Democratic Republic of the Congo', 'DR Congo', 'Congo-Kinshasa'],
  'Czech Republic': ['Czech Republic', 'Czechia'],
  'Ivory Coast': ['Ivory Coast', "Côte d'Ivoire"],
  Myanmar: ['Myanmar', 'Burma'],
  'Timor-Leste': ['Timor-Leste', 'East Timor'],
  Eswatini: ['Eswatini', 'Swaziland'],
  'Cape Verde': ['Cape Verde', 'Cabo Verde'],
  Turkey: ['Turkey', 'Türkiye'],
  'United States': ['United States', 'United States of America', 'USA', 'America'],
  'United Kingdom': ['United Kingdom', 'UK', 'Britain', 'Great Britain'],
  'North Macedonia': ['North Macedonia', 'Macedonia'],
  'Vatican City': ['Vatican City', 'Vatican', 'Holy See'],
  'United Arab Emirates': ['United Arab Emirates', 'UAE', 'Emirates'],
  'Bosnia and Herzegovina': ['Bosnia and Herzegovina', 'Bosnia'],
  'Trinidad and Tobago': ['Trinidad and Tobago', 'Trinidad'],
  'Antigua and Barbuda': ['Antigua and Barbuda', 'Antigua'],
  'Saint Kitts and Nevis': ['Saint Kitts and Nevis', 'St Kitts and Nevis'],
  'Saint Lucia': ['Saint Lucia', 'St Lucia'],
  'Saint Vincent and the Grenadines': ['Saint Vincent and the Grenadines', 'St Vincent'],
}
/** the answer shown to the player for a country (the live question uses a few formal names) */
const SHOWN = {
  "People's Republic of China": 'China', 'Kingdom of Denmark': 'Denmark', 'Kingdom of the Netherlands': 'Netherlands', 'The Bahamas': 'Bahamas',
  'The Gambia': 'Gambia', 'Federated States of Micronesia': 'Micronesia',
}
/**
 * How well-known each country is, MEASURED (`fame.cjs`): the middle of three ranks, readers of its English Wikipedia article (2023 to 2025),
 * readers in every language of Wikipedia (QRank, past year) and "in <name>" in English books (Google Books Ngram, 2015 to 2019). The
 * countries are cut into rarities by that ranking with the counts of the live "Name a country." question (10 Common, 20 Uncommon, 28 Rare,
 * 40 Exotic, 56 Legendary, 47 Mythic of 201), so a country has the same rarity in every question.
 */
const FAME = JSON.parse(fs.readFileSync(path.join(OUT, 'countries-fame.json'), 'utf8'))
const CUTS = [10, 20, 28, 40, 56, 47]
const ranked = [...FAME].sort((a, b) => a.rank - b.rank)
const fameOf = new Map(), viewsOf = new Map()
{
  let i = 0
  CUTS.forEach((n, tier) => { for (let k = 0; k < n; k++, i++) if (ranked[i]) fameOf.set(ranked[i].name, tier) })
  for (const v of FAME) viewsOf.set(v.name, -v.rank) // higher = better known
}

/** a line for each gem: the gem of a letter is the least-known country (by the ranking above) that has the letter (a missing line stops the build) */
const GEM_LINES = {
  'São Tomé and Príncipe': 'An island country in the Gulf of Guinea, off the coast of Central Africa.',
  Kiribati: 'A Pacific island country that spans all four hemispheres.',
  Comoros: 'An archipelago country in the Indian Ocean, between Mozambique and Madagascar.',
  Djibouti: 'A small country in the Horn of Africa, at the mouth of the Red Sea.',
  'Equatorial Guinea': 'A Central African country, the only one with Spanish as an official language.',
  'Guinea-Bissau': 'A West African country on the Atlantic coast, with the Bissagos Islands offshore.',
  'Marshall Islands': 'A country of coral atolls in the central Pacific Ocean.',
  Micronesia: 'The Federated States of Micronesia, a country of more than 600 Pacific islands.',
  Lesotho: 'A mountain kingdom entirely surrounded by South Africa.',
  'Solomon Islands': 'An island country in the South Pacific, east of Papua New Guinea.',
  Nauru: 'The smallest island country in the world, in the central Pacific.',
  Tonga: 'A Polynesian kingdom of about 170 islands in the South Pacific.',
  Grenada: 'An island country in the southern Caribbean, known as the Spice Isle.',
  Seychelles: 'An archipelago of 115 islands in the Indian Ocean.',
  'Saint Kitts and Nevis': 'The smallest country in the Americas, two islands in the Caribbean.',
  Tuvalu: 'A Pacific island country of nine small islands and atolls.',
  'Saint Vincent and the Grenadines': 'A Caribbean country of one main island and a chain of small islands to its south.',
  'Antigua and Barbuda': 'A Caribbean country of two main islands and many smaller ones.',
  Dominica: 'A mountainous Caribbean island, not to be confused with the Dominican Republic.',
  'Saint Lucia': 'A volcanic island country in the eastern Caribbean.',
  Palau: 'A Pacific island country of more than 300 islands, east of the Philippines.',
  Vanuatu: 'A South Pacific country of about 80 islands, once called the New Hebrides.',
  Samoa: 'An island country in the central South Pacific.',
  Burundi: 'A small landlocked country in East Africa, on Lake Tanganyika.',
  Eswatini: 'A small landlocked kingdom in southern Africa, formerly Swaziland.',
  'Cape Verde': 'An island country in the Atlantic Ocean, off the coast of West Africa.',
  Andorra: 'A small country in the Pyrenees, between France and Spain.',
  Liechtenstein: 'A small Alpine country between Switzerland and Austria.',
  'San Marino': 'One of the oldest republics in the world, surrounded by Italy.',
  Togo: 'A narrow West African country between Ghana and Benin.',
  Gabon: 'A Central African country on the Atlantic coast, mostly rainforest.',
  Mauritania: 'A large West African country, mostly in the Sahara.',
  'Central African Republic': 'A landlocked country in the middle of Africa.',
  'Republic of the Congo': 'A Central African country west of the Congo River, also called Congo-Brazzaville.',
  'Timor-Leste': 'A country on the eastern half of the island of Timor, independent since 2002.',
  Belize: 'A Central American country on the Caribbean, where English is the official language.',
  Suriname: 'The smallest country in South America, on its northern coast.',
  Guyana: 'An English-speaking country on the northern coast of South America.',
  Benin: 'A West African country on the Gulf of Guinea, between Togo and Nigeria.',
  Chad: 'A large landlocked country in north-central Africa, named after Lake Chad.',
  Niger: 'A large landlocked West African country, named after the Niger River.',
  Eritrea: 'A country in the Horn of Africa, on the Red Sea.',
  Malawi: 'A landlocked country in southeastern Africa, along Lake Malawi.',
  Moldova: 'A landlocked country in Eastern Europe, between Romania and Ukraine.',
  Gambia: 'The smallest country on mainland Africa, along the Gambia River.',
  Liberia: 'A West African country founded in the 1800s by freed slaves from the United States.',
}

const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
const db = new Database(SNAP, { readonly: true })
const QID = 'places-country'
const answers = db.prepare('select norm, name, tier from answers where question_id = ? order by tier, name').all(QID)
const spellings = db.prepare("select norm, canon_norm from spellings where question_id = ? and verdict = 'valid' and canon_norm is not null").all(QID)
const aliasesOf = new Map()
for (const s of spellings) { if (!aliasesOf.has(s.canon_norm)) aliasesOf.set(s.canon_norm, []); aliasesOf.get(s.canon_norm).push(s.norm) }

const questions = [], gems = [], summary = [], unlisted = []
// The gems: a different country for every letter (one gem repeated in sixteen questions would fill the cabinet with the same name), each
// the least-known Mythic country with the letter that no other letter took; letters with the fewest choices pick first.
const hasLetter = (name, L) => (NAMES[name] ?? [name]).some((n) => fold(n).includes(L))
const GEM_OF = {}
{
  const mythic = ranked.filter((r) => fameOf.get(r.name) === 5).reverse() // least known first
  const choices = Object.fromEntries(LETTERS.map((L) => [L, mythic.filter((r) => hasLetter(r.name, L)).map((r) => SHOWN[r.name] ?? r.name)]))
  const used = new Set()
  for (const L of [...LETTERS].sort((a, b) => choices[a].length - choices[b].length)) {
    const pick = choices[L].find((n) => !used.has(n))
    if (!pick) throw new Error('no Mythic country left for the gem of ' + L)
    used.add(pick); GEM_OF[L] = pick
  }
}
for (const L of LETTERS) {
  const list = []
  for (const a of answers) {
    const names = NAMES[a.name] ?? [a.name]
    if (!names.some((n) => fold(n).includes(L))) continue
    const shown = SHOWN[a.name] ?? a.name
    const aliases = [...new Set([...names, a.name, ...(aliasesOf.get(a.norm) ?? [])].filter((x) => x && fold(x) !== fold(shown)))]
    if (!fameOf.has(a.name)) unlisted.push(a.name)
    list.push({ name: shown, tier: fameOf.get(a.name), aliases, views: viewsOf.get(a.name) })
  }
  const gem = list.find((x) => x.name === GEM_OF[L])
  const gemName = gem.name, gemDesc = GEM_LINES[gemName]
  if (!gemDesc) throw new Error(`write a line for the gem ${gemName} (letter ${L})`)
  if (gem.tier !== 5) throw new Error(`the gem of ${L} (${gemName}) is not Mythic`)
  for (const x of list) delete x.views
  const id = `places-country-letter-${L.toLowerCase()}`
  questions.push({
    id, category: 'Places', general: true,
    prompt: `Name a country with the letter ${L} in its name.`,
    rules: `Accept any country the game accepts for "Name a country." (sovereign states today, including Taiwan, Kosovo, Palestine, the Vatican and the four countries of the United Kingdom) whose usual English name, or a common other name, has the letter ${L} (Czech Republic for Czechia, Burma for Myanmar, Holland for the Netherlands, Ivory Coast or Côte d'Ivoire). Any accepted spelling of such a country counts. Formal titles ("Republic of ...", "Kingdom of ...") do not make a country count.`,
    answers: list,
  })
  gems.push({ question_id: id, answer: gemName, description: gemDesc })
  const t = list.reduce((m, a) => ((m[a.tier] = (m[a.tier] || 0) + 1), m), {})
  summary.push(`${L}  ${String(list.length).padStart(3)} countries  tiers ${JSON.stringify(t)}  gem ${gemName}`)
}
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'bank.json'), JSON.stringify({ version: 1, note: 'Countries with a letter in their name (4 Dec 2026); built from places-country by drafts/draft-general/tools/letters.cjs', categories: ['Places'], questions }, null, 1))
fs.writeFileSync(path.join(OUT, 'gems.json'), JSON.stringify({ gems }, null, 1))
console.log(summary.join('\n'))
if (unlisted.length) throw new Error('no page views for: ' + [...new Set(unlisted)].join(', '))
fs.writeFileSync(path.join(OUT, 'country-tiers.json'), JSON.stringify(ranked.map((r) => ({ ...r, tier: fameOf.get(r.name) })), null, 1))
console.log(`wrote ${questions.length} questions to ${OUT}`)
