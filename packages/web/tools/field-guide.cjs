// Writes the Field Guide pages from fieldguide/content.cjs and fieldguide/extras.cjs (the approved text, 2 Dec 2026):
//   field-guide.html             the hub, at https://minitude.io/field-guide
//   field-guide/<slug>.html      one page per world, at https://minitude.io/field-guide/<slug>
// and rewrites public/sitemap.xml with every page of the site. The pages are plain HTML in the style of the other text pages (site.css,
// src/docpage.ts for the footer and the ad place); vite.config.ts and the server pick up every file in field-guide/ by themselves.
// Run after changing the text:   node packages/web/tools/field-guide.cjs   (the written files are committed; `npm test` checks them)
const fs = require('fs')
const path = require('path')

const WEB = path.join(__dirname, '..')
const entries = require('../fieldguide/content.cjs')
const { hub, compare } = require('../fieldguide/extras.cjs')
/** the day shown as "last updated" and in the sitemap: change it when the text changes */
const UPDATED = { text: '2 December 2026', iso: '2026-12-02' }
const ADSENSE = 'ca-pub-8003325864730114'
const ORIGIN = 'https://minitude.io'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const worldLabel = (e, i) => (e.slot === 35 ? 'World 21 of 21' : e.slot === 20 ? 'Between worlds 20 and 21' : `World ${i + 1} of 21`)
const sizeText = (e) => (e.bottom ? `${e.top} down to ${e.bottom}` : e.top)
const ad = '    <aside class="doc-ad" aria-label="Advertisement" hidden><span class="doc-ad-label">Advertisement</span><div class="doc-ad-slot"></div></aside>\n'

function head(title, description, url) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#070b17" />
  <meta name="google-adsense-account" content="${ADSENSE}" />
  <link rel="icon" href="/favicon.ico" sizes="48x48" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any" />
  <link rel="icon" href="/icon-32.png" type="image/png" sizes="32x32" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${ORIGIN}${url}" />
  <link rel="stylesheet" href="/src/site.css" />
</head>
<body class="doc">
  <header class="doc-bar">
    <div class="doc-bar-in">
      <a class="doc-mark" href="/">MINITUDE</a>
      <a class="doc-back" href="/">Play the game</a>
    </div>
  </header>

  <main class="doc-main" id="top">
`
}
const tail = `  </main>

  <div id="foot"></div>
  <script type="module" src="/src/docpage.ts"></script>
</body>
</html>
`
const GENERATED = '<!-- written by packages/web/tools/field-guide.cjs from fieldguide/content.cjs: change the text there, not here -->\n'

function worldPage(e, i) {
  const prev = entries[i - 1], next = entries[i + 1]
  const firstPara = e.body[0][1][0]
  const description = `${e.name}: ${sizeText(e)}. ${firstPara}`.replace(/\s+/g, ' ').slice(0, 155).replace(/\s+\S*$/, '') + '…'
  const sections = e.body.map(([h, ps], k) => {
    const id = h.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
    const sec = `    <section id="${id}">\n      <h2>${esc(h)}</h2>\n${ps.map((p) => `      <p>${esc(p)}</p>`).join('\n')}\n    </section>\n`
    // the ad place sits after "How small is that?" (the second section, which has no links), as on the other text pages
    return k === 1 ? sec + '\n' + ad : sec
  }).join('\n')
  const rows = (compare[e.slot] || []).map(([a, b]) => `          <tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')
  return head(`${e.name} (${sizeText(e)}) · Field guide · Minitude`, description, `/field-guide/${e.slug}`) + GENERATED + `    <p class="fg-kicker"><a href="/field-guide">Field guide</a> · ${worldLabel(e, i)}</p>
    <h1>${esc(e.name)}</h1>
    <p class="doc-lede">${esc(e.lede)}</p>
    <p class="doc-updated">Last updated ${UPDATED.text}</p>

    <figure class="fg-pic"><img src="/assets/world/i${e.slot}.png" width="320" height="180" alt="The ${esc(e.name)} world, as drawn in Minitude" /></figure>
    <dl class="fg-facts">
      <div><dt>Your size</dt><dd>${esc(sizeText(e))}</dd></div>
      <div><dt>In the game</dt><dd>${esc(e.points)} points</dd></div>
      <div><dt>How it is seen</dt><dd>${esc(e.seen)}</dd></div>
    </dl>

${sections}
    <section id="sizes">
      <h2>Sizes for comparison</h2>
      <div class="table-wrap">
        <table class="fg-table">
          <tbody>
${rows}
          </tbody>
        </table>
      </div>
    </section>

    <nav class="fg-nav" aria-label="Other worlds">
      ${prev ? `<a class="fg-prev" href="/field-guide/${prev.slug}">← ${esc(prev.name)}</a>` : '<span></span>'}
      <a class="fg-all" href="/field-guide">All worlds</a>
      ${next ? `<a class="fg-next" href="/field-guide/${next.slug}">${esc(next.name)} →</a>` : '<span></span>'}
    </nav>
` + tail
}

function hubPage() {
  const list = entries.map((e, i) => `        <li><a href="/field-guide/${e.slug}"><img src="/assets/world/i${e.slot}.png" alt="" width="80" height="45" loading="lazy" /><span class="fg-n">${esc(worldLabel(e, i))}</span><span class="fg-name">${esc(e.name)}</span><span class="fg-size">${esc(sizeText(e))}</span></a></li>`).join('\n')
  const units = hub.scale.map(([a, b]) => `          <tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')
  return head('A field guide to the very small · Minitude', 'A field guide to the very small: from human height to the Planck length, one power of ten at a time. What is really down there, how small it is, and how we know.', '/field-guide') + GENERATED + `    <h1>${esc(hub.title)}</h1>
    <p class="doc-lede">${esc(hub.lede)}</p>
    <p class="doc-updated">Last updated ${UPDATED.text}</p>

    <section id="the-journey">
      <h2>The journey</h2>
${hub.intro.map((p) => `      <p>${esc(p)}</p>`).join('\n')}
    </section>

    <section id="units">
      <h2>The units in this guide</h2>
      <div class="table-wrap">
        <table class="fg-table">
          <tbody>
${units}
          </tbody>
        </table>
      </div>
    </section>

${ad}
    <section id="worlds">
      <h2>The worlds</h2>
      <ol class="fg-list">
${list}
      </ol>
      <p>Every world above is a stop on a real dive in <a href="/">Minitude</a>: the rarer your answers, the deeper you go. Read <a href="/how-to-play">how to play</a> to start.</p>
    </section>
` + tail
}

/** every page of the site, for the sitemap: the game, the text pages, the guide */
function sitemap() {
  const fixed = [['/', '2026-11-17'], ['/how-to-play', UPDATED.iso], ['/about', UPDATED.iso], ['/privacy', '2026-11-23'], ['/field-guide', UPDATED.iso]]
  const rows = [...fixed, ...entries.map((e) => [`/field-guide/${e.slug}`, UPDATED.iso])]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.map(([u, d]) => `  <url><loc>${ORIGIN}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`
}

const dir = path.join(WEB, 'field-guide')
fs.mkdirSync(dir, { recursive: true })
for (const f of fs.readdirSync(dir)) if (f.endsWith('.html')) fs.unlinkSync(path.join(dir, f))
entries.forEach((e, i) => fs.writeFileSync(path.join(dir, `${e.slug}.html`), worldPage(e, i)))
fs.writeFileSync(path.join(WEB, 'field-guide.html'), hubPage())
fs.writeFileSync(path.join(WEB, 'public', 'sitemap.xml'), sitemap())
console.log(`wrote field-guide.html, ${entries.length} pages in field-guide/, and public/sitemap.xml`)
