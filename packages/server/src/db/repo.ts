import { randomUUID } from 'node:crypto'
import type { Statement } from 'better-sqlite3'
import type { Db } from './open'
import type { QuestionHead, QuestionRecord } from '../questions'
import { fuzzyFind, type Fuzzy } from '../match'
import { normalize } from '../normalize'

/** Version of the scoring rules stored with questions and runs. Bump it when tier meaning changes. */
export const POLICY_VERSION = 'v1'

export type QStatus = 'draft' | 'approved' | 'rejected'

/** above this many forms a question's typo check reads only the forms near the typed text (Repo.nearForms) */
export const BIG_FORMS = 50_000

export interface QuestionRow extends QuestionHead {
  status: QStatus
  source: string
  model: string | null
  policyVersion: string
  notes: string | null
  createdAt: number
  decidedAt: number | null
}

export interface AnswerRow {
  questionId: string
  norm: string
  name: string
  tier: number
  description: string | null
  source: string
  model: string | null
  review: boolean
  note: string | null
  timesGiven: number
  createdAt: number
}

export interface NewAnswer {
  questionId: string
  norm: string
  name: string
  tier: number
  description?: string | null
  source: string
  model?: string | null
  review?: boolean
  note?: string | null
  at: number
}

/** `via` (valid only) = how the text reached the answer: absent when it IS the answer, else the source of the spelling that points to it ('alias', 'typo', 'llm') */
export type Stored = { kind: 'valid'; answer: AnswerRow; via?: string } | { kind: 'invalid'; message: string }

export interface RunQuestionRow extends QuestionHead {
  idx: number
  startedAt: number | null
  busyMs: number
  result: 'valid' | 'miss' | null
  answer: string | null
  tier: number | null
  points: number | null
  finishedAt: number | null
}
export interface RunRow {
  id: string
  createdAt: number
  checker: string
  mode: 'solo' | 'daily'
  questions: RunQuestionRow[]
}

export interface DailyPlayRow {
  day: string
  guestId: string
  runId: string
  startedAt: number
  finishedAt: number | null
  total: number | null
}

export function runTotal(run: RunRow): number {
  return run.questions.reduce((a, q) => a + (q.result === 'valid' ? q.points ?? 0 : 0), 0)
}

type Row = Record<string, any>
const toQuestion = (r: Row): QuestionRow => ({
  id: r.id, category: r.category, prompt: r.prompt, rules: r.rules, status: r.status, source: r.source, model: r.model,
  policyVersion: r.policy_version, notes: r.notes, createdAt: r.created_at, decidedAt: r.decided_at,
})
const toAnswer = (r: Row): AnswerRow => ({
  questionId: r.question_id, norm: r.norm, name: r.name, tier: r.tier, description: r.description, source: r.source, model: r.model,
  review: !!r.review, note: r.note, timesGiven: r.times_given, createdAt: r.created_at,
})

const toPlay = (r: Row): DailyPlayRow => ({
  day: r.day, guestId: r.guest_id, runId: r.run_id, startedAt: r.started_at, finishedAt: r.finished_at, total: r.total,
})

/** All reads and writes of the database. Plain synchronous SQL; no cleverness. */
export class Repo {
  private cache = new Map<string, Statement<any[], any>>()
  constructor(readonly db: Db) {}

  private st(sql: string) {
    let s = this.cache.get(sql)
    if (!s) { s = this.db.prepare(sql); this.cache.set(sql, s) }
    return s
  }
  tx<T>(fn: () => T): T { return this.db.transaction(fn)() }

  // ---------------------------------------------------------------- questions
  /** false if a question with this id already exists */
  insertQuestion(q: QuestionHead & { status: QStatus; source: string; model?: string | null; notes?: string | null; at: number }): boolean {
    const r = this.st(`INSERT OR IGNORE INTO questions (id, category, prompt, rules, status, source, model, policy_version, notes, created_at, decided_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(q.id, q.category, q.prompt, q.rules, q.status, q.source, q.model ?? null, POLICY_VERSION, q.notes ?? null, q.at, q.status === 'draft' ? null : q.at)
    return r.changes > 0
  }
  getQuestion(id: string): QuestionRow | undefined {
    const r = this.st('SELECT * FROM questions WHERE id = ?').get(id) as Row | undefined
    return r ? toQuestion(r) : undefined
  }
  listQuestions(status?: QStatus): QuestionRow[] {
    const rows = (status ? this.st('SELECT * FROM questions WHERE status = ? ORDER BY category, created_at, id').all(status) : this.st('SELECT * FROM questions ORDER BY category, created_at, id').all()) as Row[]
    return rows.map(toQuestion)
  }
  approvedHeads(): QuestionHead[] {
    return (this.st("SELECT id, category, prompt, rules FROM questions WHERE status = 'approved'").all() as Row[]).map((r) => ({ id: r.id, category: r.category, prompt: r.prompt, rules: r.rules }))
  }
  /** the questions solo runs, the Daily and multiplayer draw from: approved GENERAL ones (a genre's own questions wait for the genre picker) */
  playableHeads(): QuestionHead[] {
    return (this.st("SELECT id, category, prompt, rules FROM questions WHERE status = 'approved' AND general = 1").all() as Row[]).map((r) => ({ id: r.id, category: r.category, prompt: r.prompt, rules: r.rules }))
  }
  /** a genre's own questions (approved, not General, of the genre's category): played only from the genre's button */
  genreHeads(category: string): QuestionHead[] {
    return (this.st("SELECT id, category, prompt, rules FROM questions WHERE status = 'approved' AND general = 0 AND category = ?").all(category) as Row[]).map((r) => ({ id: r.id, category: r.category, prompt: r.prompt, rules: r.rules }))
  }
  /** how many gems each genre holds (its own shelf in the cabinet, not counted with the General gems). Counts only. */
  genreGemCounts(): { name: string; total: number }[] {
    return (this.st(`SELECT q.category AS name, COUNT(*) AS n FROM gems g JOIN questions q ON q.id = g.question_id
      WHERE q.status = 'approved' AND q.general = 0 GROUP BY q.category ORDER BY q.category`).all() as Row[]).map((r) => ({ name: r.name as string, total: r.n as number }))
  }
  /** mark a question General (played by everyone) or a genre's own */
  setGeneral(id: string, general: boolean): void {
    this.st('UPDATE questions SET general = ? WHERE id = ?').run(general ? 1 : 0, id)
  }
  countByStatus(): Record<QStatus, number> {
    const out: Record<QStatus, number> = { draft: 0, approved: 0, rejected: 0 }
    for (const r of this.st('SELECT status, COUNT(*) n FROM questions GROUP BY status').all() as Row[]) out[r.status as QStatus] = r.n
    return out
  }
  setQuestionStatus(id: string, status: QStatus, at: number, note?: string): boolean {
    const before = this.getQuestion(id)
    if (!before) return false
    this.st('UPDATE questions SET status = ?, decided_at = ?, notes = COALESCE(?, notes) WHERE id = ?').run(status, at, note ?? null, id)
    this.logChange(id, null, 'question status', before.status, status, note ?? null, at)
    return true
  }

  // ---------------------------------------------------------------- answers and spellings
  getAnswer(questionId: string, norm: string): AnswerRow | undefined {
    const r = this.st('SELECT * FROM answers WHERE question_id = ? AND norm = ?').get(questionId, norm) as Row | undefined
    return r ? toAnswer(r) : undefined
  }
  answersOf(questionId: string): AnswerRow[] {
    return (this.st('SELECT * FROM answers WHERE question_id = ? ORDER BY tier, name').all(questionId) as Row[]).map(toAnswer)
  }
  /** inserts unless the canonical answer already exists; returns the row that is in the database either way */
  insertAnswer(a: NewAnswer): { row: AnswerRow; created: boolean } {
    const r = this.st(`INSERT OR IGNORE INTO answers (question_id, norm, name, tier, description, source, model, review, note, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).run(a.questionId, a.norm, a.name, a.tier, a.description ?? null, a.source, a.model ?? null, a.review ? 1 : 0, a.note ?? null, a.at)
    return { row: this.getAnswer(a.questionId, a.norm)!, created: r.changes > 0 }
  }
  insertSpelling(s: { questionId: string; norm: string; verdict: 'valid' | 'invalid'; canonNorm?: string | null; message?: string | null; source: string; model?: string | null; at: number }): boolean {
    const r = this.st(`INSERT OR IGNORE INTO spellings (question_id, norm, verdict, canon_norm, message, source, model, created_at)
      VALUES (?,?,?,?,?,?,?,?)`).run(s.questionId, s.norm, s.verdict, s.canonNorm ?? null, s.message ?? null, s.source, s.model ?? null, s.at)
    return r.changes > 0
  }
  /** What is already decided for this exact (normalised) text: a canonical answer, a spelling of one, or a stored "does not count". */
  findStored(questionId: string, norm: string): Stored | null {
    const a = this.getAnswer(questionId, norm)
    if (a) return { kind: 'valid', answer: a }
    const s = this.st('SELECT verdict, canon_norm, message, source FROM spellings WHERE question_id = ? AND norm = ?').get(questionId, norm) as Row | undefined
    if (!s) return null
    this.st('UPDATE spellings SET hits = hits + 1 WHERE question_id = ? AND norm = ?').run(questionId, norm)
    if (s.verdict === 'invalid') return { kind: 'invalid', message: s.message ?? "That doesn't count." }
    const canon = this.getAnswer(questionId, s.canon_norm)
    return canon ? { kind: 'valid', answer: canon, via: s.source } : null
  }
  /** the canonical answer a learned spelling points to (does not count as a use of the spelling) */
  findStoredSpellingTarget(questionId: string, norm: string, onlyAliases = false): AnswerRow | null {
    const s = this.st(`SELECT canon_norm FROM spellings WHERE question_id = ? AND norm = ? AND verdict = 'valid'${onlyAliases ? " AND source = 'alias'" : ''}`).get(questionId, norm) as Row | undefined
    return s ? this.getAnswer(questionId, s.canon_norm) ?? null : null
  }
  /** nearest known form within the typo budget, as canonical answers */
  /** every written form that counts for a question (answers' names, aliases, learned spellings) -> the answer it means (its norm) */
  formsOf(questionId: string): Map<string, string> {
    const forms = new Map<string, string>()
    for (const r of this.st('SELECT norm FROM answers WHERE question_id = ?').all(questionId) as Row[]) forms.set(r.norm, r.norm)
    for (const r of this.st("SELECT norm, canon_norm FROM spellings WHERE question_id = ? AND verdict = 'valid'").all(questionId) as Row[]) forms.set(r.norm, r.canon_norm)
    return forms
  }
  /**
   * The forms worth comparing with a typed text. Most questions have a few thousand forms and all are compared. A question with more than
   * BIG_FORMS (rivers: 1.1 million) would take seconds and hundreds of MB on every wrong guess, so only the forms that start with the same
   * letter are read (a range of the primary key: no extra index), and of those only lengths the typo budget can reach. On such a list a
   * wrong FIRST letter is never corrected (it already costs two slips, see match.ts).
   */
  nearForms(questionId: string, norm: string): Map<string, string> {
    if (!norm || this.formCount(questionId) <= BIG_FORMS) return this.formsOf(questionId)
    const first = [...norm][0], next = String.fromCodePoint(first.codePointAt(0)! + 1)
    const min = Math.max(1, norm.length - 8), max = norm.length + 8 // loose keys drop spaces and turn "mt" into "mount": room for both
    const forms = new Map<string, string>()
    for (const r of this.st('SELECT norm FROM answers WHERE question_id = ? AND norm >= ? AND norm < ? AND length(norm) BETWEEN ? AND ?').all(questionId, first, next, min, max) as Row[]) forms.set(r.norm, r.norm)
    for (const r of this.st("SELECT norm, canon_norm FROM spellings WHERE question_id = ? AND norm >= ? AND norm < ? AND length(norm) BETWEEN ? AND ? AND verdict = 'valid'").all(questionId, first, next, min, max) as Row[]) forms.set(r.norm, r.canon_norm)
    return forms
  }
  /** how many forms a question has (answers and valid spellings), counted once per question while the process runs */
  formCount(questionId: string): number {
    let n = this.formCounts.get(questionId)
    if (n === undefined) {
      n = ((this.st('SELECT COUNT(*) n FROM answers WHERE question_id = ?').get(questionId) as Row).n as number) + ((this.st("SELECT COUNT(*) n FROM spellings WHERE question_id = ? AND verdict = 'valid'").get(questionId) as Row).n as number)
      this.formCounts.set(questionId, n)
    }
    return n
  }
  private formCounts = new Map<string, number>()
  fuzzy(questionId: string, norm: string): { kind: 'one'; answer: AnswerRow; loose?: boolean } | { kind: 'ambiguous'; answers: AnswerRow[] } | null {
    const forms = this.nearForms(questionId, norm)
    const f: Fuzzy = fuzzyFind(norm, forms)
    if (!f) return null
    if (f.kind === 'one') return { kind: 'one', answer: this.getAnswer(questionId, f.canon)!, ...(f.loose ? { loose: true } : {}) }
    return { kind: 'ambiguous', answers: f.canons.map((c) => this.getAnswer(questionId, c)!) }
  }
  bumpGiven(questionId: string, canonNorm: string): void {
    this.st('UPDATE answers SET times_given = times_given + 1 WHERE question_id = ? AND norm = ?').run(questionId, canonNorm)
  }
  aliasesOf(questionId: string): Map<string, string[]> {
    const m = new Map<string, string[]>()
    for (const r of this.st("SELECT norm, canon_norm FROM spellings WHERE question_id = ? AND verdict = 'valid' AND source = 'alias' ORDER BY norm").all(questionId) as Row[]) {
      m.set(r.canon_norm, [...(m.get(r.canon_norm) ?? []), r.norm])
    }
    return m
  }
  rejectsOf(questionId: string): { norm: string; message: string }[] {
    return (this.st("SELECT norm, message FROM spellings WHERE question_id = ? AND verdict = 'invalid' AND source IN ('seed','admin') ORDER BY norm").all(questionId) as Row[]).map((r) => ({ norm: r.norm, message: r.message }))
  }
  answersToReview(): AnswerRow[] {
    return (this.st('SELECT * FROM answers WHERE review = 1 ORDER BY times_given DESC, question_id, name').all() as Row[]).map(toAnswer)
  }
  setTier(questionId: string, norm: string, tier: number, reason: string | null, at: number): boolean {
    const a = this.getAnswer(questionId, norm)
    if (!a) return false
    this.st('UPDATE answers SET tier = ?, review = 0, source = ? WHERE question_id = ? AND norm = ?').run(tier, 'admin', questionId, norm)
    this.logChange(questionId, norm, 'tier', String(a.tier), String(tier), reason, at)
    return true
  }
  clearReview(questionId: string, norm: string): boolean {
    return this.st('UPDATE answers SET review = 0 WHERE question_id = ? AND norm = ?').run(questionId, norm).changes > 0
  }
  /** take an answer out and store a "does not count" for it (spellings that pointed at it go too) */
  invalidateAnswer(questionId: string, norm: string, message: string, reason: string | null, at: number): boolean {
    const a = this.getAnswer(questionId, norm)
    if (!a) return false
    const wasGem = this.gemOf(questionId)?.answerNorm === norm
    this.tx(() => {
      if (wasGem) this.logChange(questionId, norm, 'gem removed', norm, null, 'the answer was removed', at)
      this.st('DELETE FROM answers WHERE question_id = ? AND norm = ?').run(questionId, norm)
      this.insertSpelling({ questionId, norm, verdict: 'invalid', message, source: 'admin', at })
      this.logChange(questionId, norm, 'answer removed', `${a.name} (tier ${a.tier})`, null, reason, at)
    })
    return true
  }

  // ---------------------------------------------------------------- how a score ranks
  /**
   * Every FINISHED run on record (solo and Daily: all of its questions have a result; a run somebody left half way is not counted), and how many
   * of them scored more than `points`. A multiplayer match is not stored, so it is not in here.
   */
  runsRank(points: number): { runs: number; above: number } {
    const r = this.st(`SELECT COUNT(*) AS runs, COALESCE(SUM(CASE WHEN total > ? THEN 1 ELSE 0 END), 0) AS above FROM (
        SELECT SUM(COALESCE(points, 0)) AS total FROM run_questions GROUP BY run_id HAVING COUNT(*) = COUNT(result))`).get(points) as Row
    return { runs: r.runs as number, above: r.above as number }
  }

  // ---------------------------------------------------------------- what counted (the Daily report's answer lists)
  /** how many canonical answers each stored tier (0 to 5) holds for a question */
  answerTierCounts(questionId: string): number[] {
    const out = [0, 0, 0, 0, 0, 0]
    for (const r of this.st('SELECT tier, COUNT(*) n FROM answers WHERE question_id = ? GROUP BY tier').all(questionId) as Row[]) out[r.tier] = r.n
    return out
  }
  /**
   * One page of a question's answers, A to Z. `tier` limits it to one stored tier, `q` to answers whose name, normalised name or an
   * alias contains the text, `excludeNorm` leaves one answer out (the gem, which is shown under its own rarity).
   */
  answerPage(questionId: string, o: { tier: number | null; q: string; excludeNorm: string | null; offset: number; limit: number }): { total: number; rows: AnswerRow[] } {
    const where = ['question_id = ?']
    const args: unknown[] = [questionId]
    if (o.tier !== null) { where.push('tier = ?'); args.push(o.tier) }
    if (o.excludeNorm) { where.push('norm <> ?'); args.push(o.excludeNorm) }
    if (o.q && this.formCount(questionId) > BIG_FORMS) {
      // a list of hundreds of thousands: a search through every name takes seconds and holds up every other player (one process, and
      // SQLite answers synchronously), so here a search finds the names, and the other spellings, that START with what was typed
      // (the few matching names are found through the primary keys first and sorted here: asked in one query, SQLite walks the whole
      // rarity index to sort)
      const nq = normalize(o.q) || o.q.toLowerCase()
      const end = nq.slice(0, -1) + String.fromCodePoint(nq.codePointAt(nq.length - 1)! + 1)
      const norms = (this.st("SELECT norm FROM answers WHERE question_id = ? AND norm >= ? AND norm < ? UNION SELECT canon_norm AS norm FROM spellings WHERE question_id = ? AND norm >= ? AND norm < ? AND verdict = 'valid' AND source = 'alias' LIMIT 5000")
        .all(questionId, nq, end, questionId, nq, end) as Row[]).map((r) => r.norm as string)
      const rows = norms.map((n) => this.getAnswer(questionId, n)).filter((a): a is AnswerRow => !!a && (o.tier === null || a.tier === o.tier) && a.norm !== o.excludeNorm)
        .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || (a.norm < b.norm ? -1 : 1))
      return { total: rows.length, rows: rows.slice(o.offset, o.offset + o.limit) }
    } else if (o.q) {
      const like = (t: string) => '%' + t.replace(/[\\%_]/g, (c) => '\\' + c) + '%'
      const nq = like(normalize(o.q) || o.q.toLowerCase())
      where.push("(name LIKE ? ESCAPE '\\' OR norm LIKE ? ESCAPE '\\' OR norm IN (SELECT canon_norm FROM spellings WHERE question_id = ? AND verdict = 'valid' AND source = 'alias' AND norm LIKE ? ESCAPE '\\'))")
      args.push(like(o.q), nq, questionId, nq)
    }
    const w = where.join(' AND ')
    const total = (this.st(`SELECT COUNT(*) n FROM answers WHERE ${w}`).get(...args) as Row).n as number
    const rows = this.st(`SELECT * FROM answers WHERE ${w} ORDER BY tier, name COLLATE NOCASE, norm LIMIT ? OFFSET ?`).all(...args, o.limit, o.offset) as Row[]
    return { total, rows: rows.map(toAnswer) }
  }
  /** a few other accepted ways of writing each of these answers (curated aliases only), by the answer's normalised name */
  aliasesFor(questionId: string, norms: string[], perAnswer = 5): Map<string, string[]> {
    const m = new Map<string, string[]>()
    if (!norms.length) return m
    const marks = norms.map(() => '?').join(',')
    for (const r of this.st(`SELECT canon_norm, norm FROM spellings WHERE question_id = ? AND verdict = 'valid' AND source = 'alias' AND canon_norm IN (${marks}) ORDER BY norm`).all(questionId, ...norms) as Row[]) {
      const list = m.get(r.canon_norm) ?? []
      if (list.length < perAnswer) { list.push(r.norm); m.set(r.canon_norm, list) }
    }
    return m
  }

  // ---------------------------------------------------------------- gems (SINGULARITY)
  /** the question's gem: which canonical answer it is and the line shown when it is found */
  gemOf(questionId: string): { answerNorm: string; description: string | null } | undefined {
    const r = this.st('SELECT answer_norm, description FROM gems WHERE question_id = ?').get(questionId) as Row | undefined
    return r ? { answerNorm: r.answer_norm, description: r.description } : undefined
  }
  /** makes this answer the question's gem (replacing the old one); false if the answer does not exist */
  setGem(questionId: string, answerNorm: string, description: string | null, note: string | null, at: number): boolean {
    const a = this.getAnswer(questionId, answerNorm)
    if (!a) return false
    const before = this.gemOf(questionId)
    this.tx(() => {
      this.st(`INSERT INTO gems (question_id, answer_norm, description, note, created_at) VALUES (?,?,?,?,?)
        ON CONFLICT(question_id) DO UPDATE SET answer_norm = excluded.answer_norm, description = excluded.description, note = excluded.note`).run(questionId, answerNorm, description, note, at)
      this.logChange(questionId, answerNorm, 'gem', before ? before.answerNorm : null, answerNorm, note, at)
    })
    return true
  }
  clearGem(questionId: string, at: number): boolean {
    const before = this.gemOf(questionId)
    if (!before) return false
    this.tx(() => {
      this.st('DELETE FROM gems WHERE question_id = ?').run(questionId)
      this.logChange(questionId, before.answerNorm, 'gem removed', before.answerNorm, null, null, at)
    })
    return true
  }
  /** every gem with its question and answer (the review lists and the audit) */
  listGems(): { question: QuestionRow; answer: AnswerRow; description: string | null; note: string | null }[] {
    const rows = this.st(`SELECT g.description AS gdesc, g.note AS gnote, g.answer_norm AS gnorm, q.* FROM gems g JOIN questions q ON q.id = g.question_id ORDER BY q.category, q.id`).all() as Row[]
    return rows.flatMap((r) => {
      const a = this.getAnswer(r.id, r.gnorm)
      return a ? [{ question: toQuestion(r), answer: a, description: r.gdesc as string | null, note: r.gnote as string | null }] : []
    })
  }
  /** how many gems each category holds, counting the questions that are played (approved, General) only: what the cabinet shows. No prompts, no answers. */
  gemSummary(): { total: number; categories: { name: string; total: number }[] } {
    const rows = this.st(`SELECT q.category AS name, COUNT(*) AS n FROM gems g JOIN questions q ON q.id = g.question_id
      WHERE q.status = 'approved' AND q.general = 1 GROUP BY q.category ORDER BY q.category`).all() as Row[]
    const categories = rows.map((r) => ({ name: r.name as string, total: r.n as number }))
    return { total: categories.reduce((a, c) => a + c.total, 0), categories }
  }

  // ---------------------------------------------------------------- runs
  createRun(questions: QuestionHead[], checker: string, at: number, mode: 'solo' | 'daily' = 'solo'): RunRow {
    const id = randomUUID()
    this.tx(() => {
      this.st('INSERT INTO runs (id, created_at, checker, policy_version, mode) VALUES (?,?,?,?,?)').run(id, at, checker, POLICY_VERSION, mode)
      questions.forEach((q, i) => this.st('INSERT INTO run_questions (run_id, idx, question_id) VALUES (?,?,?)').run(id, i, q.id))
    })
    return this.getRun(id)!
  }
  getRun(id: string): RunRow | undefined {
    const r = this.st('SELECT * FROM runs WHERE id = ?').get(id) as Row | undefined
    if (!r) return undefined
    const rows = this.st(`SELECT rq.*, q.category, q.prompt, q.rules FROM run_questions rq JOIN questions q ON q.id = rq.question_id
      WHERE rq.run_id = ? ORDER BY rq.idx`).all(id) as Row[]
    return {
      id: r.id, createdAt: r.created_at, checker: r.checker, mode: r.mode,
      questions: rows.map((x) => ({
        id: x.question_id, category: x.category, prompt: x.prompt, rules: x.rules, idx: x.idx, startedAt: x.started_at, busyMs: x.busy_ms,
        result: x.result, answer: x.answer, tier: x.tier, points: x.points, finishedAt: x.finished_at,
      })),
    }
  }
  /** the first call wins; later calls change nothing */
  markStarted(runId: string, idx: number, at: number): void {
    this.st('UPDATE run_questions SET started_at = ? WHERE run_id = ? AND idx = ? AND started_at IS NULL').run(at, runId, idx)
  }
  addBusy(runId: string, idx: number, ms: number): void {
    this.st('UPDATE run_questions SET busy_ms = busy_ms + ? WHERE run_id = ? AND idx = ?').run(Math.max(0, Math.round(ms)), runId, idx)
  }
  /** false if the question was already finished */
  finishValid(runId: string, idx: number, r: { answer: string; tier: number; points: number }, at: number): boolean {
    return this.st("UPDATE run_questions SET result = 'valid', answer = ?, tier = ?, points = ?, finished_at = ? WHERE run_id = ? AND idx = ? AND result IS NULL")
      .run(r.answer, r.tier, r.points, at, runId, idx).changes > 0
  }
  finishMiss(runId: string, idx: number, at: number): boolean {
    return this.st("UPDATE run_questions SET result = 'miss', points = 0, finished_at = ? WHERE run_id = ? AND idx = ? AND result IS NULL").run(at, runId, idx).changes > 0
  }
  /** Closes every question of a run that has no result yet as a miss. Returns how many it closed. */
  closeRun(runId: string, at: number): number {
    return this.st("UPDATE run_questions SET result = 'miss', points = 0, finished_at = ? WHERE run_id = ? AND result IS NULL").run(at, runId).changes
  }
  /**
   * Deletes solo runs that were created before `olderThan` and never finished (a question without a result): nobody is playing them any
   * more, and the rank statistic does not count a run that was left half way. Daily runs are never touched (they are closed and kept), and a
   * rating that points at a deleted run just loses the pointer. Their answers and question rows go with them. Returns how many runs went.
   * It keeps a flood of empty runs (each about 1 KB) from piling up for ever.
   */
  purgeAbandonedRuns(olderThan: number): number {
    return this.st(`DELETE FROM runs WHERE created_at < ? AND id NOT IN (SELECT run_id FROM daily_plays)
      AND EXISTS (SELECT 1 FROM run_questions q WHERE q.run_id = runs.id AND q.result IS NULL)`).run(olderThan).changes
  }
  /**
   * Deletes solo runs created before `olderThan` in which nobody typed anything and nothing scored: every question was a time-out (or was marked
   * as one by a script, which costs a script a handful of requests per run and is how a flood of "finished" junk runs is made). A run with a
   * typed answer or a valid answer is never touched. Daily runs are never touched. The only visible effect is on the "how you rank" figure:
   * a zero-point run with no typed answer at all no longer counts as a result after a day. Returns how many runs went.
   */
  purgeEmptyRuns(olderThan: number): number {
    return this.st(`DELETE FROM runs WHERE created_at < ? AND id NOT IN (SELECT run_id FROM daily_plays)
      AND NOT EXISTS (SELECT 1 FROM attempts a WHERE a.run_id = runs.id)
      AND NOT EXISTS (SELECT 1 FROM run_questions q WHERE q.run_id = runs.id AND q.result = 'valid')`).run(olderThan).changes
  }
  /** the latest moment anything happened in a run: it was created, a question started, or a question finished */
  lastActivity(runId: string): number {
    const r = this.st(`SELECT MAX(
        (SELECT created_at FROM runs WHERE id = ?),
        COALESCE((SELECT MAX(started_at) FROM run_questions WHERE run_id = ?), 0),
        COALESCE((SELECT MAX(finished_at) FROM run_questions WHERE run_id = ?), 0)) m`).get(runId, runId, runId) as Row
    return r.m
  }
  attemptCount(runId: string, idx: number): number {
    return (this.st('SELECT COUNT(*) n FROM attempts WHERE run_id = ? AND idx = ?').get(runId, idx) as Row).n
  }
  /** Texts players typed that were not found, most often first (solo and Daily runs; multiplayer keeps nothing). */
  unknownAttempts(sinceMs: number, min: number, limit: number): { questionId: string; text: string; n: number }[] {
    return (this.st(`SELECT rq.question_id AS question_id, lower(trim(a.text)) AS text, COUNT(*) AS n
      FROM attempts a JOIN run_questions rq ON rq.run_id = a.run_id AND rq.idx = a.idx
      WHERE a.status = 'unresolved' AND a.via = 'none' AND a.created_at >= ?
      GROUP BY rq.question_id, lower(trim(a.text)) HAVING COUNT(*) >= ? ORDER BY n DESC, rq.question_id LIMIT ?`).all(sinceMs, min, limit) as Row[])
      .map((r) => ({ questionId: r.question_id, text: r.text, n: r.n }))
  }
  logAttempt(a: { runId: string; idx: number; text: string; status: string; answer?: string | null; tier?: number | null; message?: string | null; via: string; ms: number; at: number }): void {
    this.st('INSERT INTO attempts (run_id, idx, text, status, answer, tier, message, via, ms, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .run(a.runId, a.idx, a.text, a.status, a.answer ?? null, a.tier ?? null, a.message ?? null, a.via, a.ms, a.at)
  }

  // ---------------------------------------------------------------- the daily challenge
  getMeta(key: string): string | undefined {
    return (this.st('SELECT value FROM meta WHERE key = ?').get(key) as Row | undefined)?.value
  }
  /** keeps the first value written */
  setMetaOnce(key: string, value: string): void {
    this.st('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)').run(key, value)
  }
  /** the questions of a day's set, in play order; undefined when no set exists for that day */
  dailySet(day: string): QuestionHead[] | undefined {
    if (!this.st('SELECT 1 FROM daily_sets WHERE day = ?').get(day)) return undefined
    return (this.st(`SELECT q.id, q.category, q.prompt, q.rules FROM daily_set_questions d JOIN questions q ON q.id = d.question_id
      WHERE d.day = ? ORDER BY d.idx`).all(day) as Row[]).map((r) => ({ id: r.id, category: r.category, prompt: r.prompt, rules: r.rules }))
  }
  /** false if a set already exists for that day (the first one wins) */
  insertDailySet(day: string, questionIds: string[], at: number): boolean {
    return this.tx(() => {
      const r = this.st('INSERT OR IGNORE INTO daily_sets (day, created_at) VALUES (?, ?)').run(day, at)
      if (r.changes === 0) return false
      questionIds.forEach((id, i) => this.st('INSERT INTO daily_set_questions (day, idx, question_id) VALUES (?,?,?)').run(day, i, id))
      return true
    })
  }
  /** removes a day's set so that it is chosen again; refuses (false) once anybody has played it */
  deleteDailySet(day: string): boolean {
    if (this.dailyPlayCount(day) > 0) return false
    return this.st('DELETE FROM daily_sets WHERE day = ?').run(day).changes > 0
  }
  /** the days that have a set, from `fromDay` on, oldest first */
  dailyDays(fromDay: string): string[] {
    return (this.st('SELECT day FROM daily_sets WHERE day >= ? ORDER BY day').all(fromDay) as Row[]).map((r) => r.day)
  }
  /** for each question, the latest day it was in a daily set */
  lastDailyUse(): Map<string, string> {
    const m = new Map<string, string>()
    for (const r of this.st('SELECT question_id, MAX(day) d FROM daily_set_questions GROUP BY question_id').all() as Row[]) m.set(r.question_id, r.d)
    return m
  }
  dailyPlay(day: string, guestId: string): DailyPlayRow | undefined {
    const r = this.st('SELECT * FROM daily_plays WHERE day = ? AND guest_id = ?').get(day, guestId) as Row | undefined
    return r ? toPlay(r) : undefined
  }
  dailyPlayByRun(runId: string): DailyPlayRow | undefined {
    const r = this.st('SELECT * FROM daily_plays WHERE run_id = ?').get(runId) as Row | undefined
    return r ? toPlay(r) : undefined
  }
  /** opens the single daily attempt of a guest: a daily run plus its play row, together */
  startDailyPlay(day: string, guestId: string, questions: QuestionHead[], checker: string, ipHash: string | null, at: number): RunRow {
    return this.tx(() => {
      const run = this.createRun(questions, checker, at, 'daily')
      this.st('INSERT INTO daily_plays (day, guest_id, run_id, ip_hash, started_at) VALUES (?,?,?,?,?)').run(day, guestId, run.id, ipHash, at)
      return run
    })
  }
  /** marks the play of this run as finished with its total. The first call wins. */
  finishDailyPlay(runId: string, total: number, at: number): boolean {
    return this.st('UPDATE daily_plays SET finished_at = ?, total = ? WHERE run_id = ? AND finished_at IS NULL').run(at, total, runId).changes > 0
  }
  dailyPlayCount(day: string): number {
    return (this.st('SELECT COUNT(*) n FROM daily_plays WHERE day = ?').get(day) as Row).n
  }
  /** how many daily runs started from one network on one day */
  dailyPlaysFromIp(day: string, ipHash: string): number {
    return (this.st('SELECT COUNT(*) n FROM daily_plays WHERE day = ? AND ip_hash = ?').get(day, ipHash) as Row).n
  }
  /** where a total stands among the runs finished on `day` */
  dailyStandings(day: string, total: number): { players: number; rank: number; below: number; best: number } {
    const one = (sql: string, ...args: unknown[]) => this.st(sql).get(...args) as Row
    const players = one('SELECT COUNT(*) n FROM daily_plays WHERE day = ? AND finished_at IS NOT NULL', day).n as number
    const above = one('SELECT COUNT(*) n FROM daily_plays WHERE day = ? AND finished_at IS NOT NULL AND total > ?', day, total).n as number
    const below = one('SELECT COUNT(*) n FROM daily_plays WHERE day = ? AND finished_at IS NOT NULL AND total < ?', day, total).n as number
    const best = (one('SELECT MAX(total) m FROM daily_plays WHERE day = ? AND finished_at IS NOT NULL', day).m as number | null) ?? 0
    return { players, rank: above + 1, below, best }
  }
  /** every day this guest finished the daily */
  finishedDaysOf(guestId: string): string[] {
    return (this.st('SELECT day FROM daily_plays WHERE guest_id = ? AND finished_at IS NOT NULL ORDER BY day DESC LIMIT 400').all(guestId) as Row[]).map((r) => r.day)
  }

  // ---------------------------------------------------------------- language model log and corrections
  /** note a model call before it is made, so that calls running at the same moment all count against the budget */
  startLlm(at: number, purpose: string, model: string): number {
    return Number(this.st("INSERT INTO llm_log (at, purpose, model, ok, ms, error) VALUES (?,?,?,0,0,'running')").run(at, purpose, model).lastInsertRowid)
  }
  /** `model` = the model that really answered, when it was not the one the call started with (a fallback) */
  finishLlm(id: number, ok: boolean, ms: number, error?: string | null, model?: string): void {
    this.st('UPDATE llm_log SET ok = ?, ms = ?, error = ?, model = COALESCE(?, model) WHERE id = ?').run(ok ? 1 : 0, Math.round(ms), error ?? null, model ?? null, id)
  }
  llmCallsSince(since: number): number {
    return (this.st('SELECT COUNT(*) n FROM llm_log WHERE at > ?').get(since) as Row).n
  }
  logChange(questionId: string, norm: string | null, what: string, before: string | null, after: string | null, reason: string | null, at: number): void {
    this.st('INSERT INTO changes (at, question_id, norm, what, before, after, reason) VALUES (?,?,?,?,?,?,?)').run(at, questionId, norm, what, before, after, reason)
  }

  // ---------------------------------------------------------------- what players send from the page under the end-of-run report
  /** One rating per run: a second tap on the same run changes its score. A multiplayer match has no run, so each is simply added. */
  addRating(r: { runId: string | null; mode: 'solo' | 'daily' | 'versus'; score: number; day: string; ipHash: string | null; at: number }): void {
    if (r.runId) {
      this.st(`INSERT INTO ratings (run_id, mode, score, day, ip_hash, created_at) VALUES (?,?,?,?,?,?)
        ON CONFLICT(run_id) DO UPDATE SET score = excluded.score`).run(r.runId, r.mode, r.score, r.day, r.ipHash, r.at)
    } else {
      this.st('INSERT INTO ratings (run_id, mode, score, day, ip_hash, created_at) VALUES (NULL,?,?,?,?,?)').run(r.mode, r.score, r.day, r.ipHash, r.at)
    }
  }
  ratingsFrom(day: string, ipHash: string): number {
    return (this.st('SELECT COUNT(*) n FROM ratings WHERE day = ? AND ip_hash = ?').get(day, ipHash) as Row).n
  }
  ratingSummary(): { total: number; average: number; byScore: number[]; byMode: Record<string, { n: number; average: number }> } {
    const all = this.st('SELECT COUNT(*) n, AVG(score) a FROM ratings').get() as Row
    const byScore = [0, 0, 0, 0, 0]
    for (const r of this.st('SELECT score, COUNT(*) n FROM ratings GROUP BY score').all() as Row[]) byScore[r.score - 1] = r.n
    const byMode: Record<string, { n: number; average: number }> = {}
    for (const r of this.st('SELECT mode, COUNT(*) n, AVG(score) a FROM ratings GROUP BY mode').all() as Row[]) byMode[r.mode] = { n: r.n, average: r.a }
    return { total: all.n, average: all.a ?? 0, byScore, byMode }
  }
  addSuggestion(s: { text: string; day: string; ipHash: string | null; at: number }): number {
    return Number(this.st('INSERT INTO suggestions (text, day, ip_hash, created_at) VALUES (?,?,?,?)').run(s.text, s.day, s.ipHash, s.at).lastInsertRowid)
  }
  suggestionsFrom(day: string, ipHash: string): number {
    return (this.st('SELECT COUNT(*) n FROM suggestions WHERE day = ? AND ip_hash = ?').get(day, ipHash) as Row).n
  }
  /** the same idea sent again (any capitals) is not stored twice */
  hasSuggestion(text: string): boolean {
    return !!this.st('SELECT 1 FROM suggestions WHERE lower(text) = lower(?) LIMIT 1').get(text)
  }
  countSuggestions(status: 'new' | 'used' | 'skipped' | 'all' = 'all'): number {
    const row = (status === 'all' ? this.st('SELECT COUNT(*) n FROM suggestions').get() : this.st('SELECT COUNT(*) n FROM suggestions WHERE status = ?').get(status)) as Row
    return row.n
  }
  listSuggestions(status: 'new' | 'used' | 'skipped' | 'all', limit: number): { id: number; text: string; status: string; day: string; createdAt: number }[] {
    const rows = (status === 'all'
      ? this.st('SELECT id, text, status, day, created_at FROM suggestions ORDER BY id DESC LIMIT ?').all(limit)
      : this.st('SELECT id, text, status, day, created_at FROM suggestions WHERE status = ? ORDER BY id DESC LIMIT ?').all(status, limit)) as Row[]
    return rows.map((r) => ({ id: r.id, text: r.text, status: r.status, day: r.day, createdAt: r.created_at }))
  }
  setSuggestionStatus(id: number, status: 'new' | 'used' | 'skipped'): boolean {
    return this.st('UPDATE suggestions SET status = ? WHERE id = ?').run(status, id).changes > 0
  }

  // ---------------------------------------------------------------- traffic (docs/TRAFFIC.md): totals only, nothing that identifies anybody
  /** one more visit on this UTC day from this browser time zone */
  addVisit(day: string, zone: string): void {
    this.st('INSERT INTO visits (day, zone, n) VALUES (?,?,1) ON CONFLICT(day, zone) DO UPDATE SET n = n + 1').run(day, zone)
  }
  /** visits per day and time zone, from `from` to `to` (both 'YYYY-MM-DD', both included) */
  visitsBetween(from: string, to: string): { day: string; zone: string; n: number }[] {
    return this.st('SELECT day, zone, n FROM visits WHERE day BETWEEN ? AND ? ORDER BY day, n DESC').all(from, to) as { day: string; zone: string; n: number }[]
  }
  /** solo runs that were finished (every one of the `runLength` questions answered or missed), per UTC day of their start */
  finishedSoloRunsBetween(from: string, to: string, runLength: number): { day: string; n: number }[] {
    return this.st(`SELECT strftime('%Y-%m-%d', r.created_at / 1000, 'unixepoch') AS day, COUNT(*) AS n
      FROM runs r
      WHERE r.mode = 'solo' AND strftime('%Y-%m-%d', r.created_at / 1000, 'unixepoch') BETWEEN ? AND ?
        AND (SELECT COUNT(*) FROM run_questions q WHERE q.run_id = r.id AND q.result IS NOT NULL) >= ?
      GROUP BY day ORDER BY day`).all(from, to, runLength) as { day: string; n: number }[]
  }
  /** Daily attempts per day: started, and finished (one row per browser per day, so "started" is also the number of Daily players) */
  dailyPlaysBetween(from: string, to: string): { day: string; started: number; finished: number }[] {
    return this.st(`SELECT day, COUNT(*) AS started, SUM(CASE WHEN finished_at IS NOT NULL THEN 1 ELSE 0 END) AS finished
      FROM daily_plays WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day`).all(from, to) as { day: string; started: number; finished: number }[]
  }

  stats(): Record<string, number> {
    const n = (sql: string) => (this.st(sql).get() as Row).n as number
    return {
      questionsApproved: n("SELECT COUNT(*) n FROM questions WHERE status = 'approved'"),
      questionsDraft: n("SELECT COUNT(*) n FROM questions WHERE status = 'draft'"),
      questionsRejected: n("SELECT COUNT(*) n FROM questions WHERE status = 'rejected'"),
      answers: n('SELECT COUNT(*) n FROM answers'),
      answersFromPlayers: n("SELECT COUNT(*) n FROM answers WHERE source = 'live'"),
      answersToReview: n('SELECT COUNT(*) n FROM answers WHERE review = 1'),
      spellings: n('SELECT COUNT(*) n FROM spellings'),
      runs: n('SELECT COUNT(*) n FROM runs'),
      dailyPlays: n('SELECT COUNT(*) n FROM daily_plays'),
      attempts: n('SELECT COUNT(*) n FROM attempts'),
      llmCalls: n('SELECT COUNT(*) n FROM llm_log'),
      llmFailures: n('SELECT COUNT(*) n FROM llm_log WHERE ok = 0'),
      ratings: n('SELECT COUNT(*) n FROM ratings'),
      suggestionsNew: n("SELECT COUNT(*) n FROM suggestions WHERE status = 'new'"),
    }
  }
}
