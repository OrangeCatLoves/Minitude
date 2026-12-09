import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * The questions that are no longer played (the bank was cut to the 320 General and 60 For Singaporeans questions on 10 Dec 2026, and the
 * old rows were deleted from the database, the owner's wish). A player may still hold a gem found on one: the cabinet puts it on a shelf of
 * its own, counted for nothing. Ids only (the questions are never asked again, so nothing about a question in play is given away).
 * Written by src/expand/overhaul.ts --retired-out.
 */
let cached: string[] | null = null
export function retiredQuestionIds(file = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'retired-questions.json')): string[] {
  if (cached) return cached
  try {
    const j = JSON.parse(readFileSync(file, 'utf8')) as { ids?: unknown }
    cached = Array.isArray(j.ids) ? j.ids.filter((x): x is string => typeof x === 'string') : []
  } catch { cached = [] }
  return cached
}
