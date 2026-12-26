import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // One line under the title on the home page
      tag: z.string().optional(),
      summary: z.string(),
      // Paragraph under the title on the game page
      intro: z.string().optional(),
      order: z.number(),
      kind: z.enum(['work', 'personal', 'study']),
      cover: image(),
      coverAlt: z.string(),
      credit: z.string().optional(),
      facts: z.array(z.object({ label: z.string(), value: z.string() })),
      videos: z.array(z.object({ id: z.string(), title: z.string() })).default([]),
    }),
});

export const collections = { projects };
