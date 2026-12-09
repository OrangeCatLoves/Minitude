/**
 * Database schema, as numbered migrations. `PRAGMA user_version` holds the number of the last migration applied.
 * To change the schema: add a NEW entry at the end. Never edit an entry that has already shipped.
 */
export const MIGRATIONS: string[] = [
  // 1: first version
  `
  CREATE TABLE questions (
    id             TEXT PRIMARY KEY,
    category       TEXT NOT NULL,
    prompt         TEXT NOT NULL,
    rules          TEXT NOT NULL,
    status         TEXT NOT NULL CHECK (status IN ('draft','approved','rejected')),
    source         TEXT NOT NULL,                 -- 'seed' | 'llm' | 'import'
    model          TEXT,
    policy_version TEXT NOT NULL,
    notes          TEXT,                          -- remarks for the human reviewer
    created_at     INTEGER NOT NULL,
    decided_at     INTEGER
  );

  -- the canonical answers of a question. The tier belongs to the canonical answer, so every spelling of it scores the same.
  CREATE TABLE answers (
    question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    norm        TEXT NOT NULL,                    -- normalised name (see normalize.ts)
    name        TEXT NOT NULL,                    -- as shown to the player
    tier        INTEGER NOT NULL CHECK (tier BETWEEN 0 AND 5),
    description TEXT,
    source      TEXT NOT NULL,                    -- 'seed' | 'draft' | 'live' | 'admin'
    model       TEXT,
    review      INTEGER NOT NULL DEFAULT 0,       -- 1 = a person should look at this one
    note        TEXT,
    times_given INTEGER NOT NULL DEFAULT 0,       -- how often players gave it (a first measure of familiarity)
    created_at  INTEGER NOT NULL,
    PRIMARY KEY (question_id, norm)
  );

  -- what players type -> the canonical answer it means, or a stored "does not count"
  CREATE TABLE spellings (
    question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    norm        TEXT NOT NULL,
    verdict     TEXT NOT NULL CHECK (verdict IN ('valid','invalid')),
    canon_norm  TEXT,                             -- for 'valid'
    message     TEXT,                             -- for 'invalid': what the player is told
    source      TEXT NOT NULL,                    -- 'alias' | 'typo' | 'llm' | 'seed' | 'admin'
    model       TEXT,
    created_at  INTEGER NOT NULL,
    hits        INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (question_id, norm),
    FOREIGN KEY (question_id, canon_norm) REFERENCES answers(question_id, norm) ON DELETE CASCADE
  );

  CREATE TABLE runs (
    id             TEXT PRIMARY KEY,
    created_at     INTEGER NOT NULL,
    checker        TEXT NOT NULL,
    policy_version TEXT NOT NULL
  );

  CREATE TABLE run_questions (
    run_id      TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
    idx         INTEGER NOT NULL,
    question_id TEXT NOT NULL REFERENCES questions(id),
    started_at  INTEGER,                          -- when the browser said the question was on screen
    busy_ms     INTEGER NOT NULL DEFAULT 0,       -- time the server spent checking answers (not the player's time)
    result      TEXT CHECK (result IN ('valid','miss')),
    answer      TEXT,
    tier        INTEGER,
    points      INTEGER,
    finished_at INTEGER,
    PRIMARY KEY (run_id, idx)
  );

  -- every answer typed, for disputes and for looking at how players answer
  CREATE TABLE attempts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id     TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
    idx        INTEGER NOT NULL,
    text       TEXT NOT NULL,
    status     TEXT NOT NULL,                     -- valid | invalid | unresolved
    answer     TEXT,
    tier       INTEGER,
    message    TEXT,
    via        TEXT NOT NULL,                     -- stored | typo | llm | none
    ms         INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX attempts_run ON attempts(run_id, idx);

  -- every call to the language model (budget and debugging)
  CREATE TABLE llm_log (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    at      INTEGER NOT NULL,
    purpose TEXT NOT NULL,                        -- judge | generate | audit
    model   TEXT NOT NULL,
    ok      INTEGER NOT NULL,
    ms      INTEGER NOT NULL,
    error   TEXT
  );
  CREATE INDEX llm_log_at ON llm_log(at);

  -- manual corrections (who changed what, and why). Past runs keep the points they earned.
  CREATE TABLE changes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    at          INTEGER NOT NULL,
    question_id TEXT NOT NULL,
    norm        TEXT,
    what        TEXT NOT NULL,
    before      TEXT,
    after       TEXT,
    reason      TEXT
  );
  `,
  // 2: the Daily Challenge (Phase 3)
  `
  ALTER TABLE runs ADD COLUMN mode TEXT NOT NULL DEFAULT 'solo' CHECK (mode IN ('solo','daily'));

  -- small settings the server keeps for itself (the day the daily started, ...)
  CREATE TABLE meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  -- the seven questions everybody gets on a UTC day, chosen once and then never changed after the first player starts
  CREATE TABLE daily_sets (
    day        TEXT PRIMARY KEY,                  -- 'YYYY-MM-DD' (UTC)
    created_at INTEGER NOT NULL
  );
  CREATE TABLE daily_set_questions (
    day         TEXT NOT NULL REFERENCES daily_sets(day) ON DELETE CASCADE,
    idx         INTEGER NOT NULL,
    question_id TEXT NOT NULL REFERENCES questions(id),
    PRIMARY KEY (day, idx)
  );
  CREATE INDEX daily_set_questions_q ON daily_set_questions(question_id, day);

  -- one row per browser (guest) per day: the single attempt
  CREATE TABLE daily_plays (
    day         TEXT NOT NULL REFERENCES daily_sets(day),
    guest_id    TEXT NOT NULL,                    -- random id the browser made up; no account, no name
    run_id      TEXT NOT NULL UNIQUE REFERENCES runs(id),
    ip_hash     TEXT,                             -- sha256(day + address): lets us cap runs per network without keeping addresses
    started_at  INTEGER NOT NULL,
    finished_at INTEGER,                          -- null while the run is open
    total       INTEGER,                          -- points, set when finished
    PRIMARY KEY (day, guest_id)
  );
  CREATE INDEX daily_plays_total ON daily_plays(day, total) WHERE finished_at IS NOT NULL;
  CREATE INDEX daily_plays_ip ON daily_plays(day, ip_hash);
  CREATE INDEX daily_plays_guest ON daily_plays(guest_id, day);
  `,
  // 3: what players send from the page under the end-of-run report. No name, no account, no guest id: only the text or the score,
  //    the day, and the same one-way network fingerprint the Daily uses (so one network cannot flood either form).
  `
  -- "how was that dive?" (1 = meh, 5 = great). A solo or daily run can be rated once (a second tap changes the score).
  CREATE TABLE ratings (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id     TEXT UNIQUE REFERENCES runs(id) ON DELETE SET NULL,   -- null for a multiplayer match
    mode       TEXT NOT NULL CHECK (mode IN ('solo','daily','versus')),
    score      INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
    day        TEXT NOT NULL,
    ip_hash    TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX ratings_day ON ratings(day);

  -- "got an idea for a question?": free text from players, read by a person (npm run cli -- suggestions list)
  CREATE TABLE suggestions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    text       TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','used','skipped')),
    day        TEXT NOT NULL,
    ip_hash    TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX suggestions_status ON suggestions(status, created_at);
  CREATE INDEX suggestions_ip ON suggestions(day, ip_hash);
  `,
  // 4: SINGULARITY gems. One gem per question: the hand-picked, very obscure answer that scores 120 points (tier 6 in the API).
  //    It is NOT a stored tier (answers.tier stays 0 to 5, the answer keeps its rarity); the answer checker reports 6 for the question's gem.
  //    `description` is the one line the player sees when they find it. Removing the answer removes its gem (`gems audit` finds questions without one).
  `
  CREATE TABLE gems (
    question_id TEXT PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
    answer_norm TEXT NOT NULL,
    description TEXT,
    note        TEXT,
    created_at  INTEGER NOT NULL,
    FOREIGN KEY (question_id, answer_norm) REFERENCES answers(question_id, norm) ON DELETE CASCADE
  );
  `,
  // 5: a count of visits, for the owner to see how many people open the game and from which part of the world (docs/TRAFFIC.md).
  //    Only a total per day and browser time zone: no address, no fingerprint, no guest id, nothing that could identify anybody.
  `
  CREATE TABLE visits (
    day  TEXT NOT NULL,                 -- 'YYYY-MM-DD' (UTC)
    zone TEXT NOT NULL,                 -- an IANA time zone the browser reported ('Asia/Singapore'), 'other' or 'unknown'
    n    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, zone)
  );
  `,
  // 6: the scoring change of 18 Nov 2026 (the owner stretched the 20 worlds over 0 to 600 points, 30 a world): Common 10 -> 20, Uncommon 20 -> 30.
  //    The points are stored with every answer, and the rank statistic and the Daily standings add them up, so answers already scored are rescaled
  //    once (by their tier) and the Daily totals are added up again. Rarer tiers are unchanged. Safe to run on an empty database.
  `
  UPDATE run_questions SET points = 30 WHERE result = 'valid' AND tier = 1 AND points = 20;
  UPDATE run_questions SET points = 20 WHERE result = 'valid' AND tier = 0 AND points = 10;
  UPDATE daily_plays SET total = (SELECT COALESCE(SUM(points), 0) FROM run_questions WHERE run_id = daily_plays.run_id) WHERE finished_at IS NOT NULL;
  `,
  // 7: the General bank (the owner, 5 to 9 Dec 2026). Solo runs, the Daily and multiplayer play only GENERAL questions (general = 1);
  //    a genre's own questions (the 60 "For Singaporeans :)" ones) are stored, approved, with general = 0, and are not played until the
  //    genre picker exists. Every question already stored is a General one.
  //    The complete lists run to 700,000 answers a question: the "everything that counted" pages (a rarity A to Z, 100 at a time) and the
  //    counts by rarity read this index instead of sorting the whole list on every page (3 to 4 s on the rivers without it).
  `
  ALTER TABLE questions ADD COLUMN general INTEGER NOT NULL DEFAULT 1;
  CREATE INDEX answers_page ON answers(question_id, tier, name COLLATE NOCASE);
  `,
]
