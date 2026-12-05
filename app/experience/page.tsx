import type { Metadata } from 'next'
import { AuthorExperience } from '@/components/author-experience'
import { cms } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'James Gholson Jr. | Books, Biography & Music',
  description: 'Browse the books and biography of James Gholson Jr., musician, educator, and author of historical fiction and music scholarship.',
}

export default async function ExperiencePage() {
  const [authorEntry, bookEntries] = await Promise.all([
    cms.getEntry('authors', 'james-gholson'),
    cms.getEntries('books'),
  ])

  const authorData = authorEntry?.data
  const books = bookEntries
    .filter((entry) => entry.data.status === 'published' && Boolean(entry.data.image))
    .sort((left, right) => left.data.sortOrder - right.data.sortOrder)
    .map(({ slug, data }) => ({
      slug,
      title: data.title,
      description: data.description,
      subtitle: data.subtitle,
      category: data.category,
      coverTone: data.coverTone,
      coverLabel: data.coverLabel,
      image: data.image,
      amazonUrl: data.amazonUrl,
      featured: data.featured,
    }))

  return (
    <AuthorExperience
      author={{
        name: authorData?.name || 'James Gholson Jr.',
        credentials: authorData?.credentials,
        bio: authorData?.bio,
        portrait: authorData?.portrait,
        amazonStore: authorData?.amazonStore || 'https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG',
        website: authorData?.website,
        location: authorData?.location,
      }}
      books={books}
    />
  )
}
