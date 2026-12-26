import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import editor from './editor/integration.mjs';

export default defineConfig({
  site: 'https://devsignerr.github.io',
  integrations: [tailwind(), sitemap(), editor()],
  // Keep article text identical to its source so the editor can find it
  markdown: { smartypants: false },
});
