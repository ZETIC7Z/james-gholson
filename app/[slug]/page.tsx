import Link from 'next/link'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { cms } from '@/lib/cms'
import { CurrentYear } from '@/components/current-year'

const authorFallback = {
  name: 'James Gholson Jr.',
  amazonStore: 'https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG',
  email: '',
  website: 'https://www.unitus.org',
}

type BookPageProps = {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  const entries = await cms.getEntries('books')

  return entries
    .filter((entry) => entry.data.status === 'published' && Boolean(entry.data.image))
    .map((entry) => ({ slug: entry.slug }))
}

export const viewport: Viewport = {
  themeColor: '#171312',
  colorScheme: 'dark',
}

async function getPublishedBooks() {
  const entries = await cms.getEntries('books')
  return entries
    .filter((entry) => entry.data.status === 'published')
    .sort((left, right) => left.data.sortOrder - right.data.sortOrder)
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { slug } = await params
  const entry = await cms.getEntry('books', slug)

  if (!entry || entry.data.status !== 'published') {
    return { title: 'Book not found' }
  }

  return {
    title: `${entry.data.title} — James Gholson Jr.`,
    description: entry.data.description || entry.data.subtitle || `Discover ${entry.data.title} by James Gholson Jr.`,
    openGraph: {
      title: `${entry.data.title} — James Gholson Jr.`,
      description: entry.data.description || entry.data.subtitle || `Discover ${entry.data.title} by James Gholson Jr.`,
      images: entry.data.image ? [entry.data.image] : [],
      type: 'book',
    },
  }
}

export default async function BookDetailPage({ params }: BookPageProps) {
  const { slug } = await params
  const [entries, authorEntry] = await Promise.all([
    getPublishedBooks(),
    cms.getEntry('authors', 'james-gholson'),
  ])
  const currentIndex = entries.findIndex((entry) => entry.slug === slug)
  if (currentIndex < 0) notFound()

  const entry = entries[currentIndex]
  const book = entry.data
  if (!book.image) notFound()
  const author = authorEntry?.data ?? authorFallback
  const previousEntry = entries[(currentIndex - 1 + entries.length) % entries.length]
  const nextEntry = entries[(currentIndex + 1) % entries.length]
  const amazonUrl = book.amazonUrl || author.amazonStore || authorFallback.amazonStore
  const synopsis = book.description || book.subtitle || `Explore ${book.title} by ${author.name}.`

  return (
    <main className="book-detail-page">
      <header className="book-detail-header">
        <nav aria-label="Main navigation" className="book-detail-nav">
          <Link href="/">Home</Link>
          <Link href="/#about">About</Link>
          <Link aria-current="page" className="book-detail-nav-active" href="/books">Books</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/#faq">Faq</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </header>

      <section className="book-detail-hero" aria-labelledby="book-detail-title">
        <p className="book-detail-category">{book.category || 'A book by James Gholson Jr.'}</p>
        <h1 id="book-detail-title" className="font-serif">{book.title}</h1>
        <p className="book-detail-author">{author.name}</p>
        <figure className="book-detail-art">
          <img src={book.image} alt={`Full cover artwork for ${book.title}`} fetchPriority="high" />
        </figure>
      </section>

      <article className="book-detail-synopsis" aria-labelledby="synopsis-heading">
        <p className="book-detail-eyebrow">{book.subtitle || book.category || 'From the bookshelf'}</p>
        <h2 id="synopsis-heading" className="font-serif">Synopsis</h2>
        <p>{synopsis}</p>
        <a className="book-detail-amazon" href={amazonUrl} target="_blank" rel="noopener noreferrer">
          View this book on Amazon <span aria-hidden="true">↗</span>
        </a>
      </article>

      <nav aria-label="Browse other books" className="book-detail-sequence">
        <Link href={`/${previousEntry.slug}`} aria-label={`Previous book: ${previousEntry.data.title}`}>
          <span aria-hidden="true">‹</span> {previousEntry.data.title}
        </Link>
        <Link href={`/${nextEntry.slug}`} aria-label={`Next book: ${nextEntry.data.title}`}>
          {nextEntry.data.title} <span aria-hidden="true">›</span>
        </Link>
      </nav>

      <section className="book-detail-cta" aria-labelledby="book-cta-title">
        <p className="book-detail-eyebrow">The author&apos;s bookshelf</p>
        <h2 id="book-cta-title">Join the author on an unforgettable journey through history, music, and storytelling.</h2>
        <p>Explore books shaped by American history and a lifetime in music—from Civil War-era Memphis to the clarinet and the concert stage.</p>
        <div className="book-detail-cta-actions">
          <Link href="/#contact" className="book-detail-button">
            Contact Me <span aria-hidden="true">›</span>
          </Link>
        </div>
      </section>

      <footer className="book-detail-footer" id="contact">
        <div className="book-detail-footer-pages">
          <h2>Pages</h2>
          <Link href="/#about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/books">Bookshelf</Link>
          <Link href="/#contact">Contact</Link>
        </div>
        <div className="book-detail-footer-contact">
          <h2>Get in touch</h2>
          {author.email && <a href={`mailto:${author.email}`}>{author.email}</a>}
          {author.website && <a href={author.website} target="_blank" rel="noopener noreferrer">Author website ↗</a>}
          <a href={author.amazonStore || authorFallback.amazonStore} target="_blank" rel="noopener noreferrer">All books on Amazon ↗</a>
        </div>
        <p className="book-detail-copyright">© <CurrentYear />{' '}{author.name}</p>
      </footer>
    </main>
  )
}
