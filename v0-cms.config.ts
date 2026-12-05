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
      }),
    }),
    books: defineCollection({
      label: 'Books',
      schema: defaultSchema.extend({
        subtitle: z.string().optional(),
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
