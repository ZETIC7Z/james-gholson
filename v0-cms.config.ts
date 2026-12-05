import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    authors: defineCollection({
      label: 'Authors',
      body: false,
      titleField: 'name',
      schema: z.object({
        name: z.string().min(1),
        credentials: z.string().optional(),
        bio: fields.markdown().optional(),
        portrait: fields.image().optional(),
        amazonStore: fields.url().optional(),
        website: fields.url().optional(),
        location: z.string().optional(),
        email: fields.email().optional(),
        gallery: z.array(z.object({
          image: fields.image(),
          alt: z.string().min(1),
          caption: z.string().optional(),
        })).default([]),
      }),
    }),
    reviews: defineCollection({
      label: 'Reader Reviews',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        bookTitle: z.string().min(1),
        rating: z.number().min(1).max(5),
        reviewCount: z.number().int().positive(),
        retailer: z.string().min(1),
        retailerUrl: fields.url(),
        excerpt: z.string().optional(),
        reviewer: z.string().optional(),
        status: z.enum(['draft', 'published']).default('published'),
        sortOrder: z.number().default(0),
      }),
    }),
    blog: defineCollection({
      label: 'Blog',
      schema: defaultSchema.extend({
        imageAlt: z.string().optional(),
        category: z.string().default('AUTHOR NOTES'),
        sortOrder: z.number().default(0),
      }),
    }),
    books: defineCollection({
      label: 'Books',
      schema: defaultSchema.extend({
        subtitle: z.string().optional(),
        landscapeImage: fields.image().optional(),
        amazonUrl: fields.url().optional(),
        category: z.string().optional(),
        coverTone: z.enum(['blue', 'ochre', 'green', 'red', 'slate', 'plum', 'teal']).default('blue'),
        coverLabel: z.string().optional(),
        featured: z.boolean().default(false),
        sortOrder: z.number().default(0),
      }),
    }),
  },
})
