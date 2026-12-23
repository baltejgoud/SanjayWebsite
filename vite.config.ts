import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { site } from './src/content/site'

export default defineConfig(({ isSsrBuild, isPreview }) => ({
  // The folder the site is served from, so https://name.github.io/folder and https://www.example.com both work.
  base: new URL(site.url + '/').pathname,
  // Built pages are separate files. The dev server sends every address to index.html instead.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), tailwind()],
  build: isSsrBuild ? { copyPublicDir: false } : { manifest: true },
}))
