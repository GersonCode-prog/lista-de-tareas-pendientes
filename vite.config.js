import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite publicar el build en GitHub Pages (o cualquier subcarpeta)
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
  },
})
