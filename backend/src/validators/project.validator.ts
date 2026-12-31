import { z } from 'zod';

const categoryEnum = z.enum(['Real Estate', 'SaaS & AI', 'Business & E-com']);

const statSchema = z.object({
  label: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(60)
});

export const projectCreateSchema = z.object({
  name: z.string().trim().min(2, 'Project name is required').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .min(2)
    .max(120),
  number: z.string().trim().max(16).optional().default('01'),
  type: z.string().trim().max(100).optional().default('Full-Stack Platform'),
  tagline: z.string().trim().max(240).optional().default(''),
  description: z.string().trim().min(4, 'Description is required').max(600),
  overview: z.string().trim().max(5000).optional().default(''),
  problem: z.string().trim().max(3000).optional().default(''),
  solution: z.string().trim().max(3000).optional().default(''),
  features: z.array(z.string().trim().min(1)).optional().default([]),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  categories: z.array(categoryEnum).min(1, 'Select at least one category'),
  liveUrl: z.string().trim().max(500).optional().default(''),
  githubUrl: z.string().trim().max(500).optional().default(''),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  accentColor: z.string().trim().max(30).optional().default('#3B82F6'),
  stats: z.array(statSchema).max(6).optional().default([]),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  coverImage: z.string().trim().max(1000).optional().default(''),
  galleryImages: z.array(z.string().trim().min(1)).optional().default([]),
  readme: z.string().optional().default(''),
  architecture: z.string().optional().default(''),
  seoTitle: z.string().trim().max(160).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
  sortOrder: z.number().int().optional().default(0)
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const readmeUpdateSchema = z.object({
  readme: z.string().max(200000)
});
