import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { SiteProtection } from '@/components/site-protection'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

const siteUrl = 'https://james-gholson.vercel.app'
const siteTitle = 'James Gholson Jr. | Author, Musician & Educator'
const siteDescription =
  "Explore the books and musical life of James Gholson Jr., DMA, retired clarinet professor, former Memphis Symphony principal clarinetist, and author of The Seasoned Clarinetist, Scrutineer's Wake, MemNoire, and Feets."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | James Gholson Jr.',
  },
  description: siteDescription,
  keywords: [
    'James Gholson Jr.',
    'James Gholson DMA',
    'The Seasoned Clarinetist',
    "Scrutineer's Wake",
    'MemNoire',
    'Feets',
    'Memphis Symphony clarinetist',
    'Rudi E. Scheidt School of Music',
    'historical fiction author',
  ],
  authors: [{ name: 'James Gholson Jr., DMA', url: siteUrl }],
  creator: 'James Gholson Jr.',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'James Gholson Jr.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1024,
        height: 576,
        alt: "James Gholson Jr. Featured Books: The Seasoned Clarinetist, Scrutineer's Wake, MemNoire, Tight and Feets",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: 'any' },
      { url: '/icon-32x32.png?v=2', sizes: '32x32', type: 'image/png' },
      { url: '/icon-16x16.png?v=2', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=2',
    apple: [{ url: '/apple-icon.png?v=2', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f3f0e9',
}

const introPrepaintScript = `(function(){try{var isDesktop=window.innerWidth>=1024&&!/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobi/i.test(navigator.userAgent);var root=document.documentElement;if(!isDesktop){root.classList.remove('intro-splash-active','intro-splash-lock');return;}var ck='jg_splash_completed',ak='jg_splash_last_active',tk='jg_splash_ttl_ms';var ttlRaw=sessionStorage.getItem(tk);var ttl=ttlRaw&&Number(ttlRaw)>0?Number(ttlRaw):1800000;var now=Date.now();var completed=sessionStorage.getItem(ck);var last=Number(sessionStorage.getItem(ak)||'0');if(last>0&&now-last>=ttl){sessionStorage.removeItem(ck);sessionStorage.setItem(ak,String(now));root.classList.add('intro-splash-active','intro-splash-lock');if(window.location.pathname!=='/'){window.location.replace('/');}return;}if(completed==='1'){sessionStorage.setItem(ak,String(now));root.classList.remove('intro-splash-active','intro-splash-lock');}else{root.classList.add('intro-splash-active','intro-splash-lock');}}catch(e){}})();`

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'James Gholson Jr.',
      description: siteDescription,
    },
    {
      '@type': 'Person',
      '@id': `${siteUrl}/#author`,
      name: 'James Gholson Jr., DMA',
      url: siteUrl,
      email: 'mailto:noslohg@duck.com',
      image: `${siteUrl}/og-image.jpg`,
      jobTitle: 'Author, Retired Clarinet Professor & Former Principal Clarinetist',
      homeLocation: { '@type': 'Place', name: 'Memphis, Tennessee' },
      sameAs: ['https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG', 'http://www.unitus.org'],
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/jg-intro-splash.css?v=1" />
        <script dangerouslySetInnerHTML={{ __html: introPrepaintScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>
        <SiteProtection />
        {children}
        <Script src="/jg-intro-splash.js?v=1" strategy="afterInteractive" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
