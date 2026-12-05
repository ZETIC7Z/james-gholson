import type { Metadata } from 'next'
import Link from 'next/link'
import { cms } from '@/lib/cms'
import { CurrentYear } from '@/components/current-year'

export const metadata: Metadata = {
  title: 'Stories from the Library — James Gholson Jr.',
  description: 'Notes on the books, history, music, and ideas behind the writing of James Gholson Jr.',
}

function monthYear(date?: string) {
  if (!date) return 'From the library'
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(`${date}T12:00:00`))
}

export default async function BlogPage() {
  const [entries, authorEntry] = await Promise.all([
    cms.getEntries('blog'),
    cms.getEntry('authors', 'james-gholson'),
  ])
  const posts = entries
    .filter((entry) => entry.data.status === 'published')
    .sort((left, right) => (right.data.date || '').localeCompare(left.data.date || '') || left.data.sortOrder - right.data.sortOrder)
  const authorName = authorEntry?.data.name || 'James Gholson Jr.'
  const featureImage = posts[0]?.data.image || '/images/blog/feets-memphis-forge.png'
  const featureAlt = posts[0]?.data.imageAlt || 'An apprentice blacksmith stands before a glowing forge in Civil War-era Memphis.'

  return (
    <main className="editorial-page">
      <header className="editorial-header">
        <Link className="editorial-wordmark" href="/" aria-label="James Gholson Jr. home">JG<span>.</span></Link>
        <nav aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/#about">About</Link>
          <Link href="/books">Books</Link>
          <Link aria-current="page" href="/blog">Blog</Link>
          <Link href="/#faq">Faq</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </header>

      <section className="editorial-intro" aria-labelledby="blog-title">
        <p className="editorial-kicker">James Gholson Jr. · Author notes</p>
        <h1 id="blog-title" className="font-serif">Stories from the library</h1>
        <p>Behind the books: American history, the craft of music, and the people whose stories deserve to be remembered.</p>
      </section>

      <section className="blog-index" aria-labelledby="posts-title">
        <div className="blog-index-heading">
          <h2 id="posts-title" className="font-serif">Posts from my blog</h2>
          <span>{String(posts.length).padStart(2, '0')} stories</span>
        </div>
        <div className="blog-post-list">
          {posts.map((post) => (
            <Link className="blog-post-row" href={`/blog/${post.slug}`} key={post.slug}>
              <time dateTime={post.data.date}>{monthYear(post.data.date)}</time>
              <span>{post.data.title}</span>
              <span className="blog-post-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="blog-letter" aria-labelledby="blog-letter-title">
        <img src={featureImage} alt={featureAlt} loading="lazy" />
        <div>
          <p className="editorial-kicker">From the author</p>
          <h2 id="blog-letter-title" className="font-serif">A library shaped by history and sound.</h2>
          <p>Explore James Gholson Jr.’s novels, music writing, and reflections on the stories behind each book.</p>
          <Link className="editorial-button" href="/books">Explore the books <span aria-hidden="true">↗</span></Link>
        </div>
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
