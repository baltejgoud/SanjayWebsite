import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/build/three.core')) return 'three-core'
          if (id.includes('/three/build/three.module')) return 'three-renderer'
          if (id.includes('/@react-three/fiber/')) return 'fiber'
          if (id.includes('/node_modules/postprocessing/')) return 'effects'
          if (id.includes('/node_modules/gsap/')) return 'gsap'
          if (id.includes('/node_modules/react-dom/')) return 'react-dom'
        },
      },
    },
  },
})
