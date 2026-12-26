import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import rehypeSections from './src/rehype-sections.mjs';

export default defineConfig({
  site: 'https://devsignerr.github.io',
  integrations: [tailwind(), sitemap({ filter: (page) => !page.endsWith('/edit/') })],
  // Old addresses that may still be linked from elsewhere
  redirects: { '/about': '/', '/projects': '/' },
  // Keep article text identical to its source so the editor can find it
  markdown: { smartypants: false, rehypePlugins: [rehypeSections] },
});
