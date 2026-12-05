import Link from 'next/link'

type FramerSiteHeaderProps = {
  current?: 'blog' | 'books'
}

export function FramerSiteHeader({ current }: FramerSiteHeaderProps) {
  return (
    <header className="framer-site-header">
      <nav aria-label="Main navigation">
        <Link href="/">Home</Link>
        <Link href="/#about">About</Link>
        <Link aria-current={current === 'books' ? 'page' : undefined} href="/#books">Books</Link>
        <Link aria-current={current === 'blog' ? 'page' : undefined} href="/blog">Blog</Link>
        <Link href="/#faq">Faq</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
    </header>
  )
}
