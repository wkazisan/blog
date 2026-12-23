import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    section: z.enum(["blog", "poetry", "personal"]).default("blog"),
    featured: z.boolean().default(false),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    updated: z.coerce.date().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    lang: z.enum(["en", "bn"]).default("en"),
    draft: z.boolean().default(false),
  }),
});

const photos = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/gallery" }),
  schema: z.object({
    title: z.string(),
    location: z.string().optional(),
    date: z.coerce.date(),
    cover: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { blog, photos };
