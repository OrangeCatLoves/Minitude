# Draft: a field guide to the very small (2 Dec 2026)

**Why:** AdSense turned the site down for "low value content" (2 Dec 2026): Google reads text, and minitude.io had one game page (a picture, to a crawler) and three short text pages. The owner chose to add real content first ("Let's do 2"), and not to work on visitors yet.

**What:** one hub page and one page per world of the game: the 20 worlds, the Unexplored stretch and Planck Foam (22 entries, about 4,500 words plus a table each). Each entry has the game's own picture, the size range (exactly the game's: world k+1 runs from 1.7 x 10^-k m to 1.7 x 10^-(k+1) m), the points that reach it, what is really there, "how small is that", "how we know" (the instrument or experiment, with names and dates), and a short table of real things near that size. Original text, plain words, nothing about questions, answers or how answers are checked.

**Look at it:** open `review.html` from this folder (everything on one page), or `designs/review-*.png`. Text: `content.cjs` (the entries) and `extras.cjs` (the hub text and the tables). `node tools/build.cjs --shots` builds the page and the pictures again.

**Facts:** written from standard references and checked once more by hand (sizes, dates, Nobel prizes, the numbers in each comparison); numbers are rounded on purpose. Worth a second reader before it goes live.

**If approved, the real pages:** `/field-guide` and `/field-guide/<slug>` as static pages in the site's own style (`site.css`, the doc-page header and footer), the world pictures from `public/assets/world/`, previous / next links, a link from the title screen's page links, the about page and how to play, each page in `sitemap.xml`, its own title and description. The server's pretty URLs and the build's page list (`vite.config.ts` `PAGES`, `packages/server/src/index.ts`) learn the new addresses. No new outside host (the security policy stays as it is) and nothing new is stored (the privacy page stays true).

**To decide:** the text (cut, add, change the tone); whether these pages get an ad place like how to play and about (the decided rule names only those two pages: widening it needs the owner's yes); where the link to the guide sits on the title screen.
