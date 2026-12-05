import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Content } from 'v0-cms/react'
import { cms } from '@/lib/cms'
import { CurrentYear } from '@/components/current-year'

type ArticlePageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

function monthYear(date?: string) {
  if (!date) return 'From the library'
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(`${date}T12:00:00`))
}

export async function generateStaticParams() {
  const entries = await cms.getEntries('blog')
  return entries.filter((entry) => entry.data.status === 'published').map((entry) => ({ slug: entry.slug }))
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const entry = await cms.getEntry('blog', slug)
  if (!entry || entry.data.status !== 'published') return { title: 'Story not found' }

  return {
    title: `${entry.data.title} — James Gholson Jr.`,
    description: entry.data.description,
    openGraph: {
      title: `${entry.data.title} — James Gholson Jr.`,
      description: entry.data.description,
      images: entry.data.image ? [entry.data.image] : [],
      type: 'article',
      publishedTime: entry.data.date,
    },
  }
}

export default async function BlogArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const [entry, authorEntry] = await Promise.all([
    cms.getEntry('blog', slug),
    cms.getEntry('authors', 'james-gholson'),
  ])
  if (!entry || entry.data.status !== 'published') notFound()

  const authorName = authorEntry?.data.name || 'James Gholson Jr.'
  const posts = (await cms.getEntries('blog'))
    .filter((post) => post.data.status === 'published')
    .sort((left, right) => (right.data.date || '').localeCompare(left.data.date || '') || left.data.sortOrder - right.data.sortOrder)
  const currentIndex = posts.findIndex((post) => post.slug === slug)
  const previousPost = posts[currentIndex + 1]
  const nextPost = posts[currentIndex - 1]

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

      <article className="blog-article">
        <Link className="blog-back-link" href="/blog">← All stories</Link>
        <p className="editorial-kicker">{entry.data.category} · {monthYear(entry.data.date)}</p>
        <h1 className="font-serif">{entry.data.title}</h1>
        <p className="blog-article-byline">By {authorName}</p>
        {entry.data.image && <figure className="blog-article-image"><img src={entry.data.image} alt={entry.data.imageAlt || entry.data.title} fetchPriority="high" /><figcaption>{entry.data.description}</figcaption></figure>}
        <div className="blog-markdown"><Content markdown={entry.body} /></div>
      </article>

      <nav className="blog-article-pagination" aria-label="More stories">
        {previousPost ? <Link href={`/blog/${previousPost.slug}`}><span>Previous story</span>{previousPost.data.title}</Link> : <span />}
        {nextPost ? <Link href={`/blog/${nextPost.slug}`}><span>Next story</span>{nextPost.data.title}</Link> : <span />}
      </nav>

      <section className="blog-letter blog-letter-compact">
        <img src="/images/blog/feets-memphis-forge.png" alt="A blacksmith’s forge in Civil War-era Memphis" loading="lazy" />
        <div>
          <p className="editorial-kicker">From the author</p>
          <h2 className="font-serif">A library shaped by history and sound.</h2>
          <p>Explore the books and the real histories, music, and ideas that inspire them.</p>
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
