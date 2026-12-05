import { AuthorExperience } from '@/components/author-experience'
import { cms } from '@/lib/cms'

export default async function Page() {
  const [authorEntry, bookEntries] = await Promise.all([
    cms.getEntry('authors', 'james-gholson'),
    cms.getEntries('books'),
  ])

  const author = authorEntry?.data ?? {
    name: 'James Gholson Jr.',
    credentials: 'DMA',
    bio: '',
    amazonStore: 'https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG',
    website: 'http://www.unitus.org',
    location: 'Memphis, Tennessee',
  }
  const books = bookEntries
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => a.data.sortOrder - b.data.sortOrder)
    .map((entry) => ({ slug: entry.slug, ...entry.data }))

  return <AuthorExperience author={author} books={books} />
}
