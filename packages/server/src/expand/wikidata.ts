/**
 * A small, polite client for Wikidata (structured data, CC0 / public domain): SPARQL queries and entity search.
 * Used only by the OFFLINE list builder (expand/build.ts), never by the running game.
 * The client name is generic on purpose; no personal details are sent.
 */
const UA = 'MinitudeListBuilder/0.1 (offline answer-list building for a trivia game)'
const SPARQL = 'https://query.wikidata.org/sparql'
const API = 'https://www.wikidata.org/w/api.php'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
let lastCall = 0
/** at most one request a second */
async function throttle(): Promise<void> {
  const wait = lastCall + 1000 - Date.now()
  if (wait > 0) await sleep(wait)
  lastCall = Date.now()
}

export type Row = Record<string, string>

/**
 * With WIKIDATA_FALLBACK=qlever, a query the Wikidata service cannot answer (it timed out, or kept failing) is asked of QLever, a fast
 * public copy of Wikidata (University of Freiburg) that answers big questions in seconds. QLever needs the prefixes spelled out and
 * limits each user to about 30 s of query time a minute: when it says "retry in N s", we wait that long.
 */
const QLEVER = 'https://qlever.cs.uni-freiburg.de/api/wikidata'
const PREFIXES = 'PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wikibase: <http://wikiba.se/ontology#> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX skos: <http://www.w3.org/2004/02/skos/core#> PREFIX schema: <http://schema.org/> PREFIX p: <http://www.wikidata.org/prop/> PREFIX ps: <http://www.wikidata.org/prop/statement/> PREFIX pq: <http://www.wikidata.org/prop/qualifier/> PREFIX xsd: <http://www.w3.org/2001/XMLSchema#> '
export async function qlever(query: string): Promise<Row[]> {
  for (let i = 0; ; i++) {
    const res = await fetch(QLEVER, {
      method: 'POST',
      headers: { 'user-agent': UA, accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ query: PREFIXES + query }).toString(),
      signal: AbortSignal.timeout(600_000),
    })
    const text = await res.text()
    if (res.ok) {
      const body = JSON.parse(text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ')) as { results: { bindings: Record<string, { value: string }>[] } }
      return body.results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])))
    }
    const wait = /retry in (\d+)s/.exec(text)
    if (i < 60 && (wait || res.status === 429)) { await sleep(((wait ? Number(wait[1]) : 120) + 2) * 1000); continue }
    throw new Error(`qlever http ${res.status}: ${text.slice(0, 300)}`)
  }
}

/** Runs a SPARQL query and returns each result row as {variable: value}. Retries when the service is busy or times out. */
export async function sparql(query: string, tries = 5): Promise<Row[]> {
  if (process.env.WIKIDATA_FALLBACK !== 'qlever') return wdqs(query, tries)
  try { return await wdqs(query, Math.min(tries, 2)) } catch { return qlever(query) }
}

async function wdqs(query: string, tries: number): Promise<Row[]> {
  let last: unknown
  for (let i = 0; i < tries; i++) {
    await throttle()
    try {
      const res = await fetch(SPARQL, {
        method: 'POST',
        headers: { 'user-agent': UA, accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ query }).toString(),
        signal: AbortSignal.timeout(90_000),
      })
      if (res.status === 429 || res.status >= 500) {
        last = new Error('wikidata http ' + res.status)
        // the service says how long to wait; do exactly that (at most two minutes), plus a little
        const asked = Number(res.headers.get('retry-after'))
        await sleep(Math.min(120_000, (Number.isFinite(asked) && asked > 0 ? asked * 1000 : 8000 * (i + 1)) + 1000))
        continue
      }
      if (!res.ok) throw new Error(`wikidata http ${res.status}: ${(await res.text()).slice(0, 300)}`)
      const text = await res.text()
      let body: { results: { bindings: Record<string, { value: string }>[] } }
      try { body = JSON.parse(text) } catch (e) {
        // now and then one label holds a raw control character, which JSON does not allow inside a string: read it as a space instead of failing the whole question
        if (e instanceof SyntaxError && /control character/i.test(e.message)) body = JSON.parse(text.replace(/[\u0000-\u001f]/g, ' '))
        else throw e
      }
      return body.results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])))
    } catch (e) {
      last = e
      if (e instanceof Error && /http 4\d\d/.test(e.message) && !/429/.test(e.message)) throw e
      // an answer cut off in the middle (the service hit its 60 s limit while sending): asking the same thing again is cut off in the same place.
      // Fail at once so that the caller can ask for a smaller part (idsInBands splits the band in two).
      if (e instanceof SyntaxError) throw e
      await sleep(3000 * (i + 1))
    }
  }
  throw last instanceof Error ? last : new Error(String(last))
}

/** Finds Wikidata items by name (to look up the Q-number of a class when writing a recipe). */
export async function searchEntity(term: string, limit = 5): Promise<{ id: string; label: string; description: string }[]> {
  await throttle()
  await sleep(2500) // the search API is stricter than the query service
  const url = `${API}?action=wbsearchentities&format=json&language=en&uselang=en&limit=${limit}&search=${encodeURIComponent(term)}`
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error('wikidata search http ' + res.status)
  const body = (await res.json()) as { search?: { id: string; label?: string; description?: string }[] }
  return (body.search ?? []).map((s) => ({ id: s.id, label: s.label ?? '', description: s.description ?? '' }))
}

export const qid = (uri: string) => uri.replace(/^.*\//, '')
