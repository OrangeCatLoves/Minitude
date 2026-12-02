# The site around the game: the page under the report and the privacy page

Added 13 Nov 2026 at the owner's request ("I want my website to look genuinely professional"). Contact details were set the same day (see "Contact details"). **Deployed to Fly on 13 Nov 2026** (machine version 10) after a `db backup` (`minitude-20261112-163704.db`). The first start ran migration 3 on the live database (52 approved questions and 78,938 answers untouched). Live check: `/privacy` loads on minitude.io, www.minitude.io and minitude-lwb.fly.dev; the new routes answer (400/404/400 for bad requests, nothing stored); one solo run played to the end showed the page under the report with the right footer; server memory 71 MB.

## What the player gets

**Under the end-of-run report** (solo, Daily, multiplayer, and "today's result" opened from the title). The report looks and works as before. Once it has settled (the buttons are showing, 2.6 s) the page becomes scrollable and a sheet slides up over the game as the player scrolls down:

1. **logbook**: `streak · played · avg · best` for this browser (see below).
2. **how was that dive?** `1 = meh · 5 = great`, buttons 1 to 5. Tapping again changes the rating.
3. **got an idea for a question? tell us what to ask**: a text box (placeholder "name a type of cloud…") and SUBMIT.
4. **footer**: `found a bug? lost your streak? contact us · instagram · privacy`, then `© 2026 Minitude`.

Leaving the report (HOME, PLAY AGAIN, Esc) closes the sheet and scrolls back to the top. While a run is being played there is nothing to scroll to.

**The privacy page**, `/privacy` (19 Nov 2026: a section "Your achievements" and a row for `minitude.achievements` were added; the date is in `src/site.ts` and in the page) (a new tab from the footer). How the game works, what is stored and why (a table), what stays in the browser (the four local-storage keys, and the visitor's own anonymous ID shown so they can quote it), who else is involved (Fly.io, Cloudflare for the domain name), rights and deletion, children, trademarks and credits, changes, contact. It must say nothing about how answers are checked: `packages/web/test/private.test.ts` guards that (the page is scanned too).

## The logbook

Stored only in the browser (`localStorage` key `minitude.logbook`), maths in `packages/core/src/logbook.ts`:
- **played**: finished runs of any kind (solo, Daily, multiplayer). **avg**: average points per run, rounded. **best**: best run.
- **streak**: days in a row (UTC) on which at least one run was finished, ending today, or yesterday while today is still open. **This is not the Daily streak** shown on the title screen (that one counts only Daily runs and lives on the server).
- A run is counted once, when its report starts. Looking at "today's result" again does not count. Damaged storage starts a fresh logbook rather than show nonsense.

## The two forms (server)

`src/siteRoutes.ts`, migration 3 in `db/schema.ts` (tables `ratings` and `suggestions`; no name, no guest id, only the text or score, the day and the same one-way day-bound network fingerprint the Daily uses).
- `POST /api/rating {runId, score}` or `{mode: 'versus', score}`. Score 1 to 5. One rating per run (a second tap changes it). The kind of run comes from the run itself, not from the browser. At most 200 a day per network.
- `POST /api/suggest {text, website}`. 5 to 140 characters, tidied (control characters, spaces), at least three letters, **no links** (almost always ads), the same idea sent again is kept once, 5 a day per network, and the database stops taking ideas at 5,000 unread. `website` is a hidden field: if a program fills it in, it is told "thanks" and nothing is kept.
- Both: at most 20 calls a minute per address, and the replies pass the same "nothing about how answers are checked" guard as the rest of the API.
- Reading them: `npm run cli -- suggestions list [--status new|used|skipped|all] [--limit 50]`, `suggestions mark <id> new|used|skipped`, `ratings` (count, average, by score and kind). `db stats` shows both counts.

## Contact details (`packages/web/src/site.ts`)

The footer shows only links that have an address, so nothing points nowhere.
- **Set on 13 Nov 2026 by the owner:** `contactEmail` is the owner's own Gmail (chosen by the owner; I had suggested `contact@minitude.io` through Cloudflare Email Routing so a personal address is not public). **On 14 Nov 2026 the owner removed the separate "business inquiries" link** (it only differed by its subject line), so the footer and the privacy page have one address: "contact us" (the `businessEmail` setting and `VITE_BUSINESS_EMAIL` are gone). The privacy page's "last updated" date was moved to 14 November 2026 for that change.
- **`instagramUrl` is empty on purpose** ("not for now"): the Instagram link is simply not shown. Set the full address in `site.ts` to show it.
- The address is visible to anyone, so expect some spam. To change it later, edit one line in `site.ts` and deploy; for a quick look in development the values can also come from `VITE_CONTACT_EMAIL` and `VITE_INSTAGRAM_URL` (build or dev time).

To deploy, follow `docs/DEPLOY.md`. The deploy runs migration 3 on the live database when the server starts (it only adds two tables); take a `db backup` first as always. The server serves `privacy.html` at `/privacy`; the build now has two pages (`vite.config.ts`).

## Decisions made without asking (tell the owner)

1. **"lost an unlock?" became "lost your streak?"**: Minitude has no unlocks. The question shows only when there is a "contact us" to answer it.
2. **Order** under the report: logbook, rating, idea box, footer (the owner listed them bottom to top).
3. **The privacy link opens in a new tab**, so the report and its SHARE button stay on screen.
4. **A report button now acts when the finger is lifted in the same place, not when it first touches.** The page can now be scrolled from the game, and the buttons sit at the bottom where a thumb starts a swipe; a swipe must not press PLAY AGAIN. A tap and a mouse click work as before.
5. **Keys typed in the page under the report belong to it.** An "h" typed in the idea box no longer means HOME, Enter does not start a new run, "m" does not toggle sound.
6. **No scroll hint** is drawn on the report: the owner asked for content people scroll down to find. An arrow or "more below" cue is a small addition if wanted.
7. **Retention.** The privacy page says records are kept as long as they are useful and then deleted or anonymised. **There is no automatic deletion job yet** (known gap: a retention rule for `attempts`). Either build one or soften the sentence.
8. **Deletion on request** is by the browser's anonymous ID, which the privacy page shows to the visitor; there is no self-service delete button.
9. **No Wikidata or Wikipedia credit** on the page: it would say where answers come from, and the owner's rule is that players are not told how answers are checked. Silkscreen (SIL Open Font License 1.1) is credited.
10. The page is a sensible draft, **not legal advice**. A lawyer should read it before the game is promoted, especially the rights, children and trademark sections, and there are no Terms of Use.

## If something changes, change the page

The privacy text is only true while these are: no cookies, no analytics or other third-party scripts, Cloudflare used for DNS only (not proxying the game), typed answers kept for solo and Daily runs but not multiplayer, ratings and ideas as above. Turning on the Cloudflare proxy, adding analytics, or storing multiplayer answers means editing `packages/web/privacy.html` and its date (`privacyUpdated` in `site.ts`).

## Where the code is

`packages/web/src/afterword.ts` (the sheet), `site.ts` (contacts and footer), `site.css` (this and the privacy page), `privacy.html` + `privacy.ts`; `index.html` has the empty `#after` element; `game.ts` opens and closes it (`syncAfter`) and records the run (`enterReport`); `packages/core/src/logbook.ts`; `packages/server/src/siteRoutes.ts`. Tests: `core/test/logbook.test.ts`, `server/test/site.test.ts`, `web/test/site.test.ts`, `web/test/private.test.ts`, and the browser test `tools/browser-test/afterword.cjs` (plays real runs to the end, scrolls, rates, sends an idea, swipes over a button, repeats on a phone size).

## The gem cabinet and the privacy page (14 Nov 2026)

The browser now keeps a **fifth** item, `minitude.gems` (the gems found: question, answer, one line, day). The privacy page says "five small items", lists it, explains the cabinet and the new rarity (Singularity 120, the most a run can score is 840); its date stayed 14 November 2026 because it changed that day. It still says nothing about how answers are checked (`packages/web/test/private.test.ts`). The cabinet itself is `packages/web/src/cabinet.ts` (HTML over the game, styled in `site.css`), opened from `#cabbtn` on the title screen and the report.

## Rank and the reading font (14 Nov 2026)

The logbook card has a fifth statistic, **rank** ("#3" big in cyan, "of 14 dives · top 21%" under it), from `GET /api/rank`; `afterword.ts` asks for it when a run ends and shows it when the answer arrives (nothing is shown if it fails). The panels over the game (`#answers`, `#cabinet`) now read in Pixelify Sans (`--read` in `site.css`); the page under the report and the privacy page keep the plain document font.

## The tab icon (16 November 2026)

The icon is the pixel **M over the game's scale bar** on a dark tile (the owner chose it from six drafts, kept in `drafts/draft-favicon/`). `node tools/make-icons.cjs` writes it into `packages/web/public`: `favicon.ico` (16, 32 and 48 pixels; browsers ask for this address by themselves), `icon.svg`, `icon-32.png` and `apple-touch-icon.png` (180 x 180, a full square: the phone rounds the corners). Both pages (`index.html`, `privacy.html`) link them. They are plain files on the same address as the game: nothing extra is loaded from anywhere else and nothing is stored, so the privacy page needed no change. The server gives them the one-day cache of pictures, so a changed icon can take a day to show for people who visited before.

## The plain pages: how to play, about (17 November 2026)

Two more pages next to the privacy page, written for visitors and for ad networks (AdSense wants real content around a game, and the game itself is a picture): `/how-to-play` (`how-to-play.html`: a run, scoring, getting small, typing and time, the Daily, solo and multiplayer, tips, common questions) and `/about` (`about.html`: the idea, what you can play, the questions, the look, an independent project). Same look and footer as the privacy page (`src/docpage.ts`, `site.css`), each with its own title, description and canonical address, plus `public/sitemap.xml` and `public/robots.txt`. The title screen shows three small links at the top right, HOW TO PLAY, ABOUT and PRIVACY (not on the lobby, a run or the report), which open the pages in a new tab. The server serves the pages at `/how-to-play`, `/about` and `/privacy` (`src/index.ts`, and `vite.config.ts` in development).

Rules that keep them true: `test/pages.test.ts` checks that the rarities and points on the how-to-play page match the game's own (`TIERS`), that the run length, the time and the best scores are right, that no gem answer of `data/gems.json` appears on any plain page, that no page names a model, a provider or a way of judging answers, and that every link goes to a page or an anchor that exists. If the rules of the game change, change the page (and its "Last updated" date).

## The field guide (2 December 2026)

AdSense turned the site down for "low value content" on 2 Dec 2026. The owner chose to add real reading material first: **a field guide to the very small**, one page per world of the game. `/field-guide` is the hub (the journey, the units, a card per world) and `/field-guide/<slug>` (22 pages: `the-room` ... `collision-hall`, `unexplored`, `planck-foam`) has, for each world, the game's own picture, the size range (exactly the game's), the points that reach it, how it is seen, "what is here", "how small is that?", "how we know" and a table of real things at that size. About 4,500 words, approved by the owner (`drafts/draft-field-guide/`).

- **Change the text** in `packages/web/fieldguide/content.cjs` (the entries) or `extras.cjs` (the hub and the tables), then run `node packages/web/tools/field-guide.cjs`: it writes `field-guide.html`, `field-guide/*.html` and `public/sitemap.xml` again (change `UPDATED` in it when the text changes). Commit the written files.
- **Links:** FIELD GUIDE on the title screen (between HOW TO PLAY and ABOUT), a question on how to play ("What is really down there?"), a line in about ("The look and the sound"), and "field guide" in every footer (`footerLinks` in `src/site.ts`, also on the privacy page and under the report).
- **Ads:** one hidden ad place per guide page (the owner's yes, 2 Dec 2026), after "How small is that?" (a section with no links), like how to play and about.
- **Served** at the pretty addresses by the server (`src/index.ts` reads `dist/field-guide/`) and by Vite in development (`vite.config.ts` reads `field-guide/`). An unknown `/field-guide/<x>` shows the game, like any unknown address.
- **Kept true by** `test/pages.test.ts`: every guide page has its own title, description and canonical address, links only to pages that exist, names no model or way of judging answers, contains no gem answer, has one hidden ad place, and holds every paragraph of the approved text; the hub links to all 22 and each links back.

