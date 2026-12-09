/**
 * The species questions of the GENERAL set rebuilt complete (9 Dec 2026). Their recipes (batch2, 6, 8, 18, 24) fetch with a fame cut-off
 * built into the fetch itself (namedBelow(..., 10) = known in at least 10 languages), so generalAll's lowered cut-off never reached them,
 * and the whole-tree query of speciesBelow came back cut short in the first run (birds: 5,408 of the 12,540 species with an English name).
 * Here each question is EVERY taxon below its groups that has an English common name (P1843), at any rank (so the group names, cobra,
 * warbler, count too), not extinct and not a fossil taxon: the names players type. The scientific name stays as another way to write it.
 * Same ids, prompts and rules as the general build; merge.cjs reads general-species/ after general-part*.
 *   WIKIDATA_FALLBACK=qlever npx tsx src/expand/newq.ts --batch generalSpecies --out C:/Users/weibi/minitude/list-build/complete/general-species [--cached]
 */
import type { NewQuestion } from './newq'
import type { Candidate } from './build'
import { detailsOf } from './build'
import { qlever } from './wikidata'
import { BATCH as GENERAL } from './generalAll'

/** the groups below which each question's answers are taken (the same roots as the original recipes) */
const ROOTS: Record<string, string[]> = {
  'animals-bird': ['Q5113'],
  'animals-fish': ['Q127282', 'Q7372'],
  'animals-mammal': ['Q7377'],
  'animals-marsupial': ['Q25336'],
  'animals-parrot': ['Q31431'],
  'animals-primate': ['Q7380'],
  'animals-reptile': ['Q122422', 'Q223044', 'Q25363', 'Q15099738'],
  'animals-rodent': ['Q10850'],
  'animals-shark-species': ['Q7372'],
  'animals-amphibian': ['Q10908'],
  'animals-snake': ['Q25537662'],
  'animals-spider': ['Q1357'],
  'animals-turtle': ['Q223044'],
  'animals-legume': ['Q44448'],
  'animals-allium': ['Q49391'],
  'animals-mushroom': ['Q27720', 'Q843232'],
  'animals-insect': ['Q22671', 'Q26371', 'Q167810', 'Q25375', 'Q25309', 'Q131250', 'Q156438', 'Q388162', 'Q188029', 'Q13676', 'Q7386', 'Q756082', 'Q7037230', 'Q133302', 'Q1138186', 'Q1280932', 'Q2276661', 'Q530200', 'Q7367', 'Q217905', 'Q474636', 'Q228241', 'Q527224', 'Q28404', 'Q1054318', 'Q626843'],
}

const named = (roots: string[]) => async (): Promise<Candidate[]> => {
  const ids = new Set<string>()
  for (const root of roots) {
    const rows = await qlever(`SELECT DISTINCT ?item WHERE { ?item wdt:P171+ wd:${root} . ?item wdt:P1843 ?cn . FILTER(LANG(?cn) = "en") FILTER NOT EXISTS { ?item wdt:P141 wd:Q237350 } FILTER NOT EXISTS { ?item wdt:P31 wd:Q23038290 } }`)
    const before = ids.size
    for (const r of rows) ids.add(r.item.split('/').pop()!)
    console.error(`  ${root}: ${rows.length} named taxa (${ids.size - before} new)`)
  }
  return detailsOf([...ids], true, '', undefined, true)
}

export const BATCH: NewQuestion[] = GENERAL.filter((d) => ROOTS[d.id]).map((d) => ({ ...d, pattern: undefined, fetch: named(ROOTS[d.id]), commonNames: true, minSignal: 0 }))
