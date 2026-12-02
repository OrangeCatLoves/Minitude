import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/** the field guide's world pages (field-guide/<slug>.html, written by tools/field-guide.cjs): /field-guide/germ-reef and so on */
const GUIDE = readdirSync(resolve(__dirname, 'field-guide')).filter((f) => f.endsWith('.html')).map((f) => 'field-guide/' + f.replace(/\.html$/, ''))
/** the plain pages around the game: /privacy is the file privacy.html, and so on (the server does the same in production, see packages/server/src/index.ts) */
export const PAGES = ['privacy', 'how-to-play', 'about', 'field-guide', ...GUIDE]

const prettyUrls = (): Plugin => ({
  name: 'pretty-urls',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      for (const p of PAGES) {
        if (req.url === '/' + p || req.url === '/' + p + '/' || req.url?.startsWith('/' + p + '?')) { req.url = '/' + p + '.html'; break }
      }
      next()
    })
  },
})

// In development the game runs on :5173 and the API on :8787; /api is proxied so the browser sees one origin.
export default defineConfig({
  plugins: [prettyUrls()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8787' },
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 800,
    // the game and the plain pages around it (privacy, how to play, about, the field guide and its world pages)
    rollupOptions: { input: { main: resolve(__dirname, 'index.html'), ...Object.fromEntries(PAGES.map((p) => [p, resolve(__dirname, p + '.html')])) } },
  },
})
