import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Base path: '/' -- changed 2026-11-27 for the Cloudflare Pages migration off
// GitHub Pages. Cloudflare Pages (like Netlify/Vercel) serves every site from
// its own root, whether that's the auto-assigned *.pages.dev subdomain or a
// custom domain added later -- there's no repo-name subpath to account for
// the way GitHub Pages had. AuthContext.jsx's and checkout.js's redirectTo
// URLs build off `import.meta.env.BASE_URL` rather than a hardcoded path, so
// this one change is all that's needed there; no code changes to update.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
})
