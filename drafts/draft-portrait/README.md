# Draft: Minitude on phones, upright and sideways (2 Dec 2026)

**Why:** the owner's iPhone 16 Pro screenshot of the title screen held upright: the game is a fixed 16:9 strip in the middle of the screen, with large empty bands above and below and very small text ("I dislike the arrangement ... I want it to fit the screen nicely"). The screenshot was deleted from the repo root after it was read, as asked.

**The owner's choices (2 Dec 2026):** the layout "picture on top" (the world picture whole, at the full width of the phone, at the top; everything else laid out for a phone underneath), on EVERY screen, the phone ad stays the 320 x 50 banner at the bottom (150 px clear), and a draft sheet first.

**Look at it:** open `portrait.html` from this folder, or `designs/sheet.png` and `designs/phone-1.png` to `phone-6.png` (title; a question with the keyboard open; the reveal; "Did you mean...?"; the report; a multiplayer question). Drawn at 402 x 874 (iPhone 16 Pro CSS pixels) with the status bar, Safari's bottom bar and the iOS keyboard, using the game's own pictures (`public/assets/world/i*.png`, the explorer at its place in the picture) and fonts. `node tools/shots.cjs` takes the pictures again.

**The plan if approved:** the upright layout whenever the window is taller than wide; phones held sideways and computers keep today's layout exactly. The scene (world picture, zoom, life, effects, world cards, hints, the gem's pull, the finale) is drawn in the picture band as today; the text parts (title buttons, question, answer box, timer, "did you mean", the reveal's name and description, the report, the players panel, the lobby) get upright positions below it. The depth rail becomes a thin bar under the picture. Ads: the title screen only, one 320 x 50 banner, 150 px clear of every button, above Safari's bar; none when the phone is too short for the gap. The HTML screens (gem cabinet, accepted answers, the page under the report, the text pages) already fit phones.

**To decide:** changes to any of the six screens; whether upright tablets get the same layout (suggested: yes).

**Upright: APPROVED by the owner on 2 Dec 2026 ("It looks good"); upright tablets get it too (the owner: yes).**

## Sideways (landscape), second round (2 Dec 2026)

The owner's second screenshot (iPhone held sideways in Safari, deleted after reading as asked): Safari keeps the address bar and the tab bar at the top (the page does not scroll, so they never tuck away), leaving about 874 x 270; the game is boxed in by the height with empty bands at both sides; SOUND ON, GEM CABINET and the page links sit on the picture's corners; the "one attempt" note falls below the picture. The owner wants to use the entire screen and said yes to: **picture plus side panel** (the picture whole on the left, filling the height; every text part in a column on the right), **a home-screen web app** (no Safari bars) **and a FULL SCREEN button** where browsers allow it (Android, computers; on an iPhone a one-line "Add to Home Screen" tip), and a draft first.

**Look at it:** `landscape.html`, `designs/landscape-sheet.png`, `designs/landscape-1.png` to `landscape-6.png` (title in Safari; a question with the keyboard open, the worst case of about 90 px; the reveal; the report; multiplayer after your answer; the title opened from the home screen). `node tools/shots.cjs` takes the pictures of both drafts.

**Rule:** the side-panel layout when the space for the game is much wider than the picture (wider than about 2 to 1); computers and ordinary windows keep today's layout and ads. Ads unchanged (none on a phone held sideways). One build for both phone layouts.

**BUILT and LIVE on 2 Dec 2026** (the owner: "I need you to build and deploy them"): `packages/web/src/layout.ts`, `src/screen.ts`, the panel in `game.ts`, `reportPanel` in `ui.ts`, `public/manifest.webmanifest`; what differs from the drafts and why is in `docs/DECISIONS.md` ("The phone layouts").
