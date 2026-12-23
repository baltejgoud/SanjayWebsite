import { defineConfig } from 'vite'

export default defineConfig({
  // Relative addresses, so the built site works in a folder (GitHub Pages) and on its own domain alike.
  base: './',
  build: { chunkSizeWarningLimit: 700 },
})
