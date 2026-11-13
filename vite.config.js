import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { site } from './src/site.js';
import { renderPolicy } from './scripts/policy.mjs';
import { renderTerms } from './scripts/terms.mjs';

export default defineConfig({
  plugins: [vue(), {
    name: 'local-legal-preview',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        try {
          if (path === '/privacy/' || path === '/privacy') {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(await renderPolicy(site));
            return;
          }
          if (path === '/termsOfService.html') {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(await renderTerms(site));
            return;
          }
        } catch (error) {
          next(error);
          return;
        }
        next();
      });
    },
  }],
  build: {
    rollupOptions: { input: ['index.html', 'privacy/index.html', '404.html'] },
    assetsInlineLimit: 0,
  },
});
