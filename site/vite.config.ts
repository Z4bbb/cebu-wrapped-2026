import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Link previews need full addresses. Set VITE_SITE_URL when the site has one; until then the tags stay relative. */
const preview = (site: string): Plugin => ({
  name: 'site-address',
  transformIndexHtml: (html) => ({
    html: site ? html.replaceAll('content="./og.png"', `content="${site.replace(/\/$/, '')}/og.png"`) : html,
    tags: site ? [{ tag: 'meta', attrs: { property: 'og:url', content: site }, injectTo: 'head' as const }] : [],
  }),
});

export default defineConfig(({ mode }) => ({
  base: './', // the build works from any folder on any static host
  plugins: [react(), preview(process.env.VITE_SITE_URL ?? loadEnv(mode, '.').VITE_SITE_URL ?? '')],
  build: { chunkSizeWarningLimit: 700 }, // mostly the barangay boundaries and data register, about 140 kB compressed
  server: { fs: { allow: ['..'] } }, // publication data lives beside site/
}));
