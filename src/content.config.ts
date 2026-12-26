import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Define the projects collection schema
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      cover: image(),
      coverAlt: z.string(),
      tags: z.array(z.string()),
      date: z.date(),
      period: z.string().optional(),
      videos: z.array(z.object({ id: z.string(), title: z.string() })).default([]),
    }),
});

export const collections = { projects };
