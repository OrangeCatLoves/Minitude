// One fame ranking from three independent measures, so that no single measure's quirk decides a rarity:
//   en     readers of the English Wikipedia article, 2023 to 2025 (pageviews.cjs)      leans to news and English readers
//   world  readers in EVERY language of Wikipedia, past year (QRank, qrank.cjs)          has some automated traffic (Cape Verde 2nd)
//   books  "in <name>" in English books, 2015 to 2019 (Google Books Ngram, books.cjs)   long-run familiarity; left out where a name is ambiguous
// Each answer is ranked on each measure; its fame is the MIDDLE of its ranks (the median of three, or the mean of two where books is left out).
//   node fame.cjs <countries|capitals>    reads list-build/letters/<kind>-{views,qrank,books}.json, writes <kind>-fame.json
const fs = require('fs'), path = require('path')
const DIR = 'C:/Users/weibi/minitude/list-build/letters'
const KIND = process.argv[2]
const load = (m) => JSON.parse(fs.readFileSync(path.join(DIR, `${KIND}-${m}.json`), 'utf8'))
const en = load('views'), world = load('qrank'), books = load('books')
const names = en.map((e) => e.name)
const rankBy = (rows, key) => {
  const valid = rows.filter((r) => r[key] !== null && r[key] !== undefined)
  const sorted = [...valid].sort((a, b) => b[key] - a[key])
  return new Map(sorted.map((r, i) => [r.name, i + 1]))
}
const rEn = rankBy(en, 'views'), rWorld = rankBy(world, 'views'), rBooks = rankBy(books, 'books')
const rows = names.map((n) => {
  const rs = [rEn.get(n), rWorld.get(n), rBooks.get(n)].filter((x) => x !== undefined).sort((a, b) => a - b)
  const middle = rs.length === 3 ? rs[1] : (rs[0] + rs[1]) / 2
  return { name: n, en: rEn.get(n), world: rWorld.get(n), books: rBooks.get(n) ?? null, middle, sum: rs.reduce((a, b) => a + b, 0) / rs.length }
})
rows.sort((a, b) => a.middle - b.middle || a.sum - b.sum)
rows.forEach((r, i) => (r.rank = i + 1))
fs.writeFileSync(path.join(DIR, `${KIND}-fame.json`), JSON.stringify(rows, null, 1))
console.log(rows.map((r) => `${r.rank}.${r.name} (${r.en}/${r.world}/${r.books ?? '-'})`).join('  '))
