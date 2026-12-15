import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/posts'
  }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
    cover: image().optional(),
    translations: z.array(z.string()).optional(),
    translation: z.string().optional(),
    // Id of the post that search engines should show instead of this one
    canonical: z.string().optional()
  })
})

export const collections = {
  posts
}
