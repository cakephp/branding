import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectSchema } from './data/catalogue';

export const collections = {
  projects: defineCollection({
    loader: glob({ base: './src/content/projects', pattern: '*.json' }),
    schema: projectSchema,
  }),
  guidelines: defineCollection({
    loader: glob({ base: './src/content/guidelines', pattern: '*.mdx' }),
    schema: z.object({ title: z.string().min(1), order: z.number().int().positive() }),
  }),
};
