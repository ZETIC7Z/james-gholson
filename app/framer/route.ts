import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cms } from '@/lib/cms'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const fallbackAuthor = {
  name: 'James Gholson Jr.',
  credentials: 'DMA',
  bio: '',
  portrait: '',
  amazonStore: 'https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG',
  website: 'http://www.unitus.org',
  location: 'Memphis, Tennessee',
  email: '',
}

const safeJson = (value: unknown) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function GET(request: Request) {
  const [authorEntry, bookEntries, reviewEntries, blogEntries, template] = await Promise.all([
    cms.getEntry('authors', 'james-gholson'),
    cms.getEntries('books'),
    cms.getEntries('reviews'),
    cms.getEntries('blog'),
    readFile(path.join(process.cwd(), 'public/framer/index.html'), 'utf8'),
  ])

  const author = authorEntry?.data ?? fallbackAuthor
  const books = bookEntries
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => a.data.sortOrder - b.data.sortOrder)
    .map((entry) => ({ slug: entry.slug, ...entry.data }))
  const reviews = reviewEntries
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => a.data.sortOrder - b.data.sortOrder)
    .map((entry) => ({ slug: entry.slug, ...entry.data }))
  const posts = blogEntries
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => a.data.sortOrder - b.data.sortOrder)
    .map((entry) => ({ slug: entry.slug, ...entry.data, body: entry.body }))

  const description = `Explore the books and life of ${author.name}, author, retired clarinet professor, and former principal clarinetist of the Memphis Symphony.`
  const title = `${author.name} — Author, Musician & Educator`
  const origin = new URL(request.url).origin
  const authorPortrait = author.portrait || '/images/author/james-gholson.jpg'
  const shareImage = typeof authorPortrait === 'string' && /^https:\/\//.test(authorPortrait) ? authorPortrait : `${origin}${authorPortrait}`
  const content = safeJson({ author, books, reviews, posts })
  const injectedContent = `<script>window.__JG_CONTENT__=${content}</script><script src="/jg-rebrand.js?v=45" defer></script>`

  let html = template
    .replace(/<head([^>]*)>/i, '<head$1><base href="/"><link rel="stylesheet" href="/jg-rebrand.css?v=32">')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttribute(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escapeAttribute(description)}">`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeAttribute(title)}">`)
    .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeAttribute(description)}">`)
    .replace(/<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeAttribute(title)}">`)
    .replace(/<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapeAttribute(description)}">`)
    .replace(/<\/head>/i, `<meta property="og:type" content="website"><meta property="og:site_name" content="${escapeAttribute(author.name)}"><meta property="og:url" content="${escapeAttribute(origin)}"><meta property="og:image" content="${escapeAttribute(shareImage)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${escapeAttribute(shareImage)}"><link rel="canonical" href="${escapeAttribute(origin)}"></head>`)
    .replace(/<script>try\{if\(localStorage\.getItem\("__framer_force_showing_editorbar_since"\)\)[\s\S]*?<\/script>/i, '')
    .replace(/<script\b(?=[^>]*\bsrc=["'][^"']*(?:script-[^/"']+|editorbar|EditButton|bootstrap|\/edit\/init)[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<link\b(?=[^>]*href=["'][^"']*(?:editorbar|canvas-sandbox|default-favicon|default-touch-icon)[^"']*["'])[^>]*>/gi, '')
    .replace(/<link\b(?=[^>]*\brel=["'](?:icon|apple-touch-icon)["'])[^>]*>/gi, '')
    .replace(/var scripts = (\[[^\]]*\]);/, (_match, list: string) => {
      const scriptPaths = JSON.parse(list) as string[]
      const runtimePaths = scriptPaths.filter((src) => !/(?:react[.]production|react-dom(?:-server-legacy[.]browser)?[.]production|react-jsx-runtime[.]production)[.]min-/.test(src))
      return `var scripts = ${JSON.stringify(runtimePaths)};`
    })
    .replace(/(?:Sofia|Sophia)\s+Monroe/gi, author.name)
    .replace(/<\/head>/i, '<link rel="icon" href="/icon.svg"></head>')
    .replace(/<\/body>/i, `${injectedContent}</body>`)

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Strict-Transport-Security': 'max-age=63072000',
    },
  })
}
