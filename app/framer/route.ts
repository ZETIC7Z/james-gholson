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
  email: 'noslohg@duck.com',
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

const nextRouteLinks: Array<[string, string]> = [
  ['href="./blog.html"', 'href="/blog"'],
  ['href="./index.html#books"', 'href="/#books"'],
]

const introPrepaintScript = `<script>(function(){try{var isDesktop=window.innerWidth>=1024&&!/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobi/i.test(navigator.userAgent);var root=document.documentElement;if(!isDesktop){root.classList.remove('intro-splash-active','intro-splash-lock');return;}var ck='jg_splash_completed',ak='jg_splash_last_active',tk='jg_splash_ttl_ms';var ttlRaw=sessionStorage.getItem(tk);var ttl=ttlRaw&&Number(ttlRaw)>0?Number(ttlRaw):1800000;var now=Date.now();var completed=sessionStorage.getItem(ck);var last=Number(sessionStorage.getItem(ak)||'0');if(last>0&&now-last>=ttl){sessionStorage.removeItem(ck);sessionStorage.setItem(ak,String(now));root.classList.add('intro-splash-active','intro-splash-lock');return;}if(completed==='1'){sessionStorage.setItem(ak,String(now));root.classList.remove('intro-splash-active','intro-splash-lock');}else{root.classList.add('intro-splash-active','intro-splash-lock');}}catch(e){}})();</script>`

const fullPageLinkGuard = `<script>window.addEventListener('click',function(event){if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;var link=event.target instanceof Element?event.target.closest('a[href]'):null;if(!link||(link.target&&link.target!=='_self'))return;var url=new URL(link.getAttribute('href')||'',window.location.href);if(url.origin!==window.location.origin)return;var page=url.pathname.replace(/\\.html$/,'');var isBooks=page==='/books';if(!isBooks&&page!=='/blog'&&page.indexOf('/blog/')!==0)return;event.preventDefault();event.stopImmediatePropagation();window.location.assign(isBooks?'/books':page+url.search)},true)</script>`

export async function GET(request: Request) {
  const [authorEntry, bookEntries, reviewEntries, blogEntries, template] = await Promise.all([
    cms.getEntry('authors', 'james-gholson'),
    cms.getEntries('books'),
    cms.getEntries('reviews'),
    cms.getEntries('blog'),
    readFile(path.join(process.cwd(), 'public/framer/index.html'), 'utf8'),
  ])

  const author = { ...fallbackAuthor, ...(authorEntry?.data ?? {}), email: authorEntry?.data?.email || fallbackAuthor.email }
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

  const description = `Explore the books and musical life of ${author.name}, DMA, retired clarinet professor, former Memphis Symphony principal clarinetist, and author of The Seasoned Clarinetist, Scrutineer's Wake, MemNoire, and Feets.`
  const title = `${author.name} | Author, Musician & Educator`
  const fwdHost = request.headers.get('x-forwarded-host') || request.headers.get('host')
  const fwdProto = request.headers.get('x-forwarded-proto') || (fwdHost && !fwdHost.includes('localhost') && !fwdHost.includes('0.0.0.0') ? 'https' : 'http')
  const origin = fwdHost ? `${fwdProto}://${fwdHost}` : new URL(request.url).origin
  const shareImage = `${origin}/og-image.jpg`
  const shareAlt = `${author.name} Featured Books: The Seasoned Clarinetist, Scrutineer's Wake, MemNoire, Tight and Feets`
  const jsonLd = safeJson({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${origin}/#website`, url: origin, name: author.name, description },
      {
        '@type': 'Person',
        '@id': `${origin}/#author`,
        name: `${author.name}, DMA`,
        url: origin,
        email: `mailto:${author.email}`,
        image: shareImage,
        jobTitle: 'Author, Retired Clarinet Professor & Former Principal Clarinetist',
        homeLocation: { '@type': 'Place', name: author.location || 'Memphis, Tennessee' },
        sameAs: [author.amazonStore, author.website].filter(Boolean),
      },
    ],
  })
  const content = safeJson({ author, books, reviews, posts })
  const injectedContent = `<script>window.__JG_CONTENT__=${content}</script><script src="/jg-rebrand.js?v=60" defer></script><script src="/jg-intro-splash.js?v=1" defer></script><script src="/jg-protect.js?v=1" defer></script>`

  const headSocialAndIcons = `<meta name="keywords" content="James Gholson Jr., The Seasoned Clarinetist, Scrutineer's Wake, MemNoire, Feets, Memphis Symphony, clarinetist, historical fiction"><meta name="robots" content="index, follow"><meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:site_name" content="${escapeAttribute(author.name)}"><meta property="og:image" content="${escapeAttribute(shareImage)}"><meta property="og:image:secure_url" content="${escapeAttribute(shareImage)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="576"><meta property="og:image:alt" content="${escapeAttribute(shareAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${escapeAttribute(shareImage)}"><link rel="icon" href="/favicon.ico?v=2" sizes="any"><link rel="shortcut icon" href="/favicon.ico?v=2"><link rel="icon" type="image/png" sizes="32x32" href="/icon-32x32.png?v=2"><link rel="icon" type="image/png" sizes="16x16" href="/icon-16x16.png?v=2"><link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png?v=2">`

  let html = template
    .replace(/<head([^>]*)>/i, `<head$1><base href="/">${headSocialAndIcons}<link rel="stylesheet" href="/jg-intro-splash.css?v=1">${introPrepaintScript}<link rel="stylesheet" href="/jg-rebrand.css?v=44">${fullPageLinkGuard}`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttribute(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escapeAttribute(description)}">`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeAttribute(title)}">`)
    .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeAttribute(description)}">`)
    .replace(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapeAttribute(origin)}">`)
    .replace(/<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeAttribute(title)}">`)
    .replace(/<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapeAttribute(description)}">`)
    .replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeAttribute(origin)}">`)
    .replace(/<script>try\{if\(localStorage\.getItem\("__framer_force_showing_editorbar_since"\)\)[\s\S]*?<\/script>/i, '')
    .replace(/<script\b(?=[^>]*\bsrc=["'][^"']*(?:script-[^/"']+|editorbar|EditButton|bootstrap|\/edit\/init)[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<link\b(?=[^>]*href=["'][^"']*(?:editorbar|canvas-sandbox|default-favicon|default-touch-icon)[^"']*["'])[^>]*>/gi, '')
    .replace(/<link\b(?=[^>]*\brel=["'](?:icon|apple-touch-icon)["'])(?!.*\?v=2)[^>]*>/gi, '')
    .replace(/var scripts = (\[[^\]]*\]);/, (_match, list: string) => {
      const scriptPaths = JSON.parse(list) as string[]
      const runtimePaths = scriptPaths.filter((src) => !/(?:react[.]production|react-dom(?:-server-legacy[.]browser)?[.]production|react-jsx-runtime[.]production)[.]min-/.test(src))
      return `var scripts = ${JSON.stringify(runtimePaths)};`
    })
    .replace(/<\/head>/i, `<script type="application/ld+json">${jsonLd}</script></head>`)
    .replace(/<\/body>/i, `${injectedContent}</body>`)

  for (const [from, to] of nextRouteLinks) html = html.replaceAll(from, to)

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Strict-Transport-Security': 'max-age=63072000',
    },
  })
}
