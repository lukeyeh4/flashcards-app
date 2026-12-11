import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The card editor is lazy-loaded; pre-bundle it with React at dev-server start so the browser
  // never gets a second React copy from a late dependency re-optimisation.
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'use-sync-external-store/shim',
      'use-sync-external-store/shim/with-selector',
      '@tiptap/react',
      '@tiptap/starter-kit',
    ],
  },
})
