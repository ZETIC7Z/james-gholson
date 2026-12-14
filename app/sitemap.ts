import type { MetadataRoute } from 'next'
import { cms } from '@/lib/cms'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = 'https://james-gholson.vercel.app'
  const [books, posts] = await Promise.all([cms.getEntries('books'), cms.getEntries('blog')])
  const now = new Date()

  const routes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/books`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
  ]

  for (const b of books.filter((e) => e.data.status === 'published')) {
    routes.push({ url: `${base}/${b.slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 })
  }
  for (const p of posts.filter((e) => e.data.status === 'published')) {
    routes.push({ url: `${base}/blog/${p.slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 })
  }
  return routes
}
