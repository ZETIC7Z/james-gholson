import type { Metadata } from 'next'
import Link from 'next/link'
import { cms } from '@/lib/cms'
import { CurrentYear } from '@/components/current-year'

export const metadata: Metadata = {
  title: 'Books — James Gholson Jr.',
  description: 'Explore the books of James Gholson Jr., from historical fiction and contemporary novels to music and reading guides.',
}

export default async function BooksPage() {
  const [entries, authorEntry] = await Promise.all([
    cms.getEntries('books'),
    cms.getEntry('authors', 'james-gholson'),
  ])
  const books = entries
    .filter((entry) => entry.data.status === 'published')
    .sort((left, right) => left.data.sortOrder - right.data.sortOrder)
  const authorName = authorEntry?.data.name || 'James Gholson Jr.'

  return (
    <main className="editorial-page">
      <header className="editorial-header">
        <Link className="editorial-wordmark" href="/" aria-label="James Gholson Jr. home">JG<span>.</span></Link>
        <nav aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/#about">About</Link>
          <Link aria-current="page" href="/books">Books</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/#faq">Faq</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </header>

      <section className="editorial-intro" aria-labelledby="books-title">
        <p className="editorial-kicker">The library · {books.length} titles</p>
        <h1 id="books-title" className="font-serif">Books for the curious.</h1>
        <p>Stories shaped by American history, music, memory, and the people who carry them forward.</p>
      </section>

      <section className="book-index-grid" aria-label="Published books">
        {books.map((book) => (
          <Link className="book-index-card" href={`/${book.slug}`} key={book.slug}>
            <div className="book-index-cover">
              {book.data.image && <img src={book.data.image} alt={`Cover of ${book.data.title} by ${authorName}`} loading="lazy" />}
            </div>
            <p>{book.data.category || 'From the library'}</p>
            <h2 className="font-serif">{book.data.title}</h2>
            <span className="book-index-description">{book.data.description || book.data.subtitle}</span>
            <span className="book-index-link">Read about this book <span aria-hidden="true">↗</span></span>
          </Link>
        ))}
      </section>

      <footer className="editorial-footer">
        <div className="editorial-footer-pages">
          <h2>Pages</h2>
          <Link href="/#about">About</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/books">Bookshelf</Link>
          <Link href="/#contact">Contact</Link>
        </div>
        <p>© <CurrentYear />{' '}{authorName}</p>
      </footer>
    </main>
  )
}
