# General-only bank and complete answer lists (plan, 5 Dec 2026)

## What the owner asked (5 Dec 2026)

- Stop the genre build (the unfinished code is kept in `parked/genre-build.patch`, `parked/genres.ts`, `parked/genres.test.ts`).
- The question bank becomes ONLY the General questions the owner reviewed (`general.txt`, 302) plus the 16 "country with the letter X" questions: 318 in all. Every other question is retired.
- Make the answers of every one of them as complete as possible, worldwide: "capture ALL supermarkets in the whole wide world"; "search extremely thoroughly for all sources"; "inclusivity is extremely important: I don't want any particular group of people to feel that their culture, place or whatever is unrecognised".

## Why answers are missing today (found 5 Dec 2026)

1. **A fame cut-off on every question.** Each list kept only Wikidata items with articles in at least N Wikipedia languages (N = 10 for retail chains: 238 kept of 11,681; Sheng Siong, FairPrice, Cold Storage, Shoprite, Pick n Pay dropped). It was meant to keep junk out; it removed exactly the local and national answers.
2. **One class only.** "Mountain" took items filed as mountains, not volcanoes (Mount Rinjani is missing).
3. **Questions built separately.** "Name a mountain" (1,183) refuses 1,898 of the 2,002 answers of "Name a mountain in Switzerland"; 31,583 such gaps over 55 pairs.
4. **Wikidata alone.** Brands, local dishes, places and species that have no Wikidata item (or no English label) were never seen.

## Sources, by kind of question (free licences only; see "Credits")

| Kind | Sources |
|---|---|
| everything | Wikidata with NO fame cut-off, every subclass, labels in every Latin-script language and English aliases; Wikipedia "List of ..." articles and categories in many languages |
| shops, banks, restaurant and fast-food chains, fuel, pharmacies, fashion, hotels | Name Suggestion Index (OpenStreetMap volunteers, BSD licence): brands per shop type and country |
| food and drink brands (candy, cereal, soft drinks, beer) | Open Food Facts brands (ODbL), Wikidata, NSI |
| cities, mountains, rivers, lakes, islands, deserts, valleys, waterfalls, volcanoes, beaches | GeoNames (CC BY 4.0): every named feature of the right kind, with its other names |
| airports | OurAirports (public domain): every airport, with IATA and ICAO codes |
| species (birds, mammals, fish, insects, trees, mushrooms ...) | IOC World Bird List, Catalogue of Life / GBIF and ITIS common names, Wikidata taxa |
| songs, albums, singers, bands | MusicBrainz (CC0) |
| languages, ethnic groups, religions, festivals | ISO 639-3 / Glottolog, CLDR, Wikidata, Wikipedia lists per country |
| dishes and cuisines | Wikidata + Wikipedia cuisine categories of every country, in that country's languages |

## Inclusivity, measured

For every question about places, food, people or culture: a COVERAGE REPORT by country (how many answers each of the ~200 countries has). A country with none or very few is looked at by hand and filled from its own sources. The report is on the review sheet.

## Rarity

Measured fame only (`tools/fame.cjs`: English readers, readers in every language (QRank), books); an answer no fame source knows is Mythic.

## Engineering needed first

- The typo match compares a typed text with EVERY spelling of the question (`Repo.formsOf` + `fuzzyFind`): fine for 10,000, not for 1,000,000. It needs an index (e.g. SymSpell deletes) before the big lists go live.
- Database size and the 512 MB machine: measured on a copy before any release.

## Steps

1. Pilot on four questions of different kinds (retail chains, mountains, a dish question, a people question): before/after counts, coverage by country, a sample of new answers on the sheet. The owner looks.
2. The index for the typo match.
3. All 318, in groups (places, organisations, people, works, nature, food, culture), each group on the review sheet before it is accepted.
4. Retire the other 698 questions (on a copy first; gems, achievements and past results checked), import, rehearse, deploy on the owner's word.

## The owner's decisions (5 Dec 2026)

- **City** = any town or city with at least 1,000 people (GeoNames `cities1000`, about 150,000 places): "Name a city" and every "city in [country]".
- **Retired questions' gems**: players keep the ones they found, on a separate "retired" shelf of the cabinet; they no longer count toward the total, which becomes 318 (Singularity Complete = all 318).
- **Credits**: yes, a short "Sources" line on the About page (GeoNames, MusicBrainz, the species lists and the other sources that ask for it).
- **Rollout**: a pilot of four questions first (retail chains, mountains, a dish question, a people question), shown on the sheet with counts by country; then all 318 group by group.
