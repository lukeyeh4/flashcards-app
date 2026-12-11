import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Production only: a Content Security Policy as a <meta> tag. Scripts come only from this site (plus the
 * inline theme script, allowed by its hash); the page may connect only to itself and the Claude API, so
 * nothing injected could send data or the API key anywhere else. (Dev server injects inline scripts, so not there.)
 */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const sha256 = async (text: string) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))))
        const inline = await Promise.all([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(async (m) => `'sha256-${await sha256(m[1])}'`))
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${inline.join(' ')}`,
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          'font-src https://fonts.gstatic.com',
          "img-src 'self' data: blob:",
          "connect-src 'self' https://api.anthropic.com",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ')
        return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
      },
    },
  }
}

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site from /flashcards-app/ (and `vite preview` copies that); the router reads
  // this via import.meta.env.BASE_URL. The dev server stays at /.
  base: command === 'build' || isPreview ? '/flashcards-app/' : '/',
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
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
}))
