import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  metadataBase: new URL('https://james-gholson.vercel.app'),
  title: 'James Gholson, Jr. — Author, Musician & Educator',
  description: 'Discover the books, biography, and musical life of James Gholson, DMA — author, retired Memphis Symphony principal clarinetist, and educator.',
  openGraph: {
    title: 'James Gholson, Jr. — Author, Musician & Educator',
    description: 'Stories shaped by history and sound. Explore the books and life of James Gholson, DMA.',
    type: 'website',
    url: 'https://james-gholson.vercel.app',
    siteName: 'James Gholson, Jr.',
    images: [{ url: '/images/author/james-gholson.jpg', alt: 'James Gholson Jr., author and retired clarinetist' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'James Gholson, Jr. — Author, Musician & Educator',
    description: 'Stories shaped by history and sound.',
    images: ['/images/author/james-gholson.jpg'],
  },

  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f3f0e9',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
