import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://devsignerr.github.io',
  integrations: [tailwind(), sitemap({ filter: (page) => !page.endsWith('/edit/') })],
  // Keep article text identical to its source so the editor can find it
  markdown: { smartypants: false },
});
