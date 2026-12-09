/**
 * How the overhauled bank behaves on the server (9 Dec 2026): time and memory of the answer checker and the "everything that counted"
 * pages on the biggest lists, against a database file (a copy). Mirrors what the live server does for one guess.
 *   node --expose-gc --import tsx src/expand/bench380.ts --db <file>
 */
import { openDb } from '../db/open'
import { Repo } from '../db/repo'
import { PipelineJudge } from '../judge/pipeline'

const file = process.argv[process.argv.indexOf('--db') + 1]
const db = openDb(file)
const repo = new Repo(db)
const judge = new PipelineJudge(repo, null)
const mb = () => (process.memoryUsage().rss / 1e6).toFixed(0) + ' MB'
const gc = (globalThis as { gc?: () => void }).gc ?? (() => {})
let peak = 0
const tick = () => { peak = Math.max(peak, process.memoryUsage().rss) }
const cases: [string, string][] = [
  ['places-river', 'Mekong'], ['places-river', 'Mekng'], ['places-river', 'Mississipi'], ['places-river', 'Sungei Kranji'], ['places-river', 'xqzv river thing'],
  ['places-river', 'Amazon River'], ['places-river', 'rhine'], ['places-river', 'Danub'],
  ['places-mountain', 'Mount Everest'], ['places-mountain', 'Kilimanjar'], ['places-mountain', 'Mt Fuji'], ['places-mountain', 'Bukit Timah Hill'],
  ['places-city', 'Singapore'], ['places-city', 'Barcelonna'], ['places-city', 'Kuala Lumpar'],
  ['music-singer', 'Taylor Swift'], ['music-singer', 'Beyonse'], ['music-singer', 'JJ Lin'],
  ['misc-payment-method', 'Paynow'], ['misc-crime', 'shopliftin'], ['sg-mp', 'Lee Kuan Yew'], ['sg-mp', 'Pritam Sing'],
]
;(async () => {
  console.log('start', mb())
  for (const [qid, text] of cases) {
    const q = repo.approvedHeads().find((h) => h.id === qid) ?? { id: qid, category: '', prompt: '', rules: '' }
    gc(); const t = performance.now()
    const r = await judge.judge(q, text, 'ask')
    tick()
    const o = r as unknown as { status?: string; answer?: { name?: string }; suggestion?: { name?: string } }
    console.log(`${qid.padEnd(20)} ${text.padEnd(18)} ${(performance.now() - t).toFixed(0).padStart(5)} ms  ${mb().padStart(7)}  ${JSON.stringify(r).slice(0, 110)}`)
  }
  for (const [tier, q] of [[5, ''], [0, ''], [null, 'nile'], [null, 'kampong']] as [number | null, string][]) {
    gc(); const t = performance.now()
    const p = repo.answerPage('places-river', { tier, q, excludeNorm: null, offset: 300, limit: 100 }); tick()
    console.log(`answer page rivers tier ${tier} "${q}": ${p.total} total, ${(performance.now() - t).toFixed(0)} ms, ${mb()}`)
  }
  console.log('forms counted (rivers):', repo.formCount('places-river'), '; peak', (peak / 1e6).toFixed(0), 'MB')
})()
