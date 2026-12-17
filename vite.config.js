import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

// Base path: '/' -- changed 2026-11-27 for the Cloudflare Pages migration off
// GitHub Pages. Cloudflare Pages (like Netlify/Vercel) serves every site from
// its own root, whether that's the auto-assigned *.pages.dev subdomain or a
// custom domain added later -- there's no repo-name subpath to account for
// the way GitHub Pages had. AuthContext.jsx's and checkout.js's redirectTo
// URLs build off `import.meta.env.BASE_URL` rather than a hardcoded path, so
// this one change is all that's needed there; no code changes to update.
// The Dogon module's map needs a Mapbox public token. It is kept out of git:
// the module's bundle holds the placeholder __MAPBOX_PUBLIC_TOKEN__, and this
// plugin swaps in the real value from MAPBOX_PUBLIC_TOKEN (.env locally, or the
// build variables in Cloudflare) while dist is written. Restrict that token to
// the site's URLs in the Mapbox dashboard. Without it, the map just stays blank.
function mapboxToken(mode) {
  const token = loadEnv(mode, process.cwd(), '').MAPBOX_PUBLIC_TOKEN || process.env.MAPBOX_PUBLIC_TOKEN || ''
  const swap = (text) => text.replaceAll('__MAPBOX_PUBLIC_TOKEN__', token)
  return {
    name: 'soveu-mapbox-token',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/classroom-modules/dogon-sirius/') || !req.url.includes('.js')) return next()
        const file = path.join(process.cwd(), 'public', decodeURIComponent(req.url.split('?')[0]))
        if (!fs.existsSync(file)) return next()
        res.setHeader('Content-Type', 'text/javascript')
        res.end(swap(fs.readFileSync(file, 'utf8')))
      })
    },
    closeBundle() {
      const dir = path.join(process.cwd(), 'dist', 'classroom-modules', 'dogon-sirius', 'assets')
      if (!fs.existsSync(dir)) return
      for (const f of fs.readdirSync(dir)) {
        if (!f.endsWith('.js')) continue
        const full = path.join(dir, f)
        fs.writeFileSync(full, swap(fs.readFileSync(full, 'utf8')))
      }
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: '/',
  plugins: [react(), tailwindcss(), mapboxToken(mode)],
}))
