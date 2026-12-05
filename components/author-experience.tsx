'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import gsap from 'gsap'
import { ArrowDown, ArrowUpRight, BookOpen, X } from 'lucide-react'
import { Component, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import type { Group } from 'three'

type Book = {
  slug: string
  title: string
  description?: string
  subtitle?: string
  category?: string
  coverTone: string
  coverLabel?: string
  image?: string
  amazonUrl?: string
  featured: boolean
}

type Author = {
  name: string
  credentials?: string
  bio?: string
  portrait?: string
  amazonStore?: string
  website?: string
  location?: string
}

const coverColors: Record<string, string> = {
  blue: '#31546b',
  ochre: '#aa7443',
  green: '#556e5c',
  red: '#9c5949',
  slate: '#59646a',
  plum: '#755b69',
  teal: '#447775',
}

function FloatingVolumes() {
  const group = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.elapsedTime * 0.22) * 0.14
      group.current.position.y = Math.sin(clock.elapsedTime * 0.55) * 0.08
    }
  })

  return (
    <group ref={group} rotation={[0.03, -0.35, -0.04]}>
      <Float speed={1.05} rotationIntensity={0.035} floatIntensity={0.12}>
        <mesh position={[0, -0.66, 0.08]} rotation={[0, 0, -0.12]} castShadow>
          <boxGeometry args={[2.58, 0.34, 1.82]} />
          <meshStandardMaterial color="#c8b79a" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.42, 0.08]} rotation={[0, 0, -0.12]} castShadow>
          <boxGeometry args={[2.5, 0.2, 1.74]} />
          <meshStandardMaterial color="#f0e8d9" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0.08]} castShadow>
          <boxGeometry args={[2.33, 0.88, 1.62]} />
          <meshStandardMaterial color="#31546b" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.12, 0.818]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[1.96, 0.56, 0.012]} />
          <meshStandardMaterial color="#e3d6c0" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.14, 0.83]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.035, 0.65, 0.016]} />
          <meshStandardMaterial color="#aa7443" metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.55, 0]} rotation={[0, 0, -0.16]} castShadow>
          <boxGeometry args={[2.48, 0.18, 1.72]} />
          <meshStandardMaterial color="#aa7443" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.69, 0]} rotation={[0, 0, -0.16]} castShadow>
          <boxGeometry args={[2.4, 0.1, 1.66]} />
          <meshStandardMaterial color="#efe6d8" roughness={0.9} />
        </mesh>
      </Float>
    </group>
  )
}

class GraphicsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function StaticBookScene() {
  return <div className="scene-books-fallback"><span className="fallback-volume fallback-volume-back" /><span className="fallback-volume fallback-volume-middle" /><span className="fallback-volume fallback-volume-front"><span>JAMES GHOLSON, JR.</span><strong>THE WRITTEN LIFE</strong></span></div>
}

function BookScene() {
  const [webglReady, setWebglReady] = useState(false)

  useEffect(() => {
    const probe = document.createElement('canvas')
    try {
      const context = probe.getContext('webgl2') || probe.getContext('webgl')
      if (!context) return
      const rendererExtension = context.getExtension('WEBGL_debug_renderer_info')
      const renderer = context.getParameter(rendererExtension?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER)
      context.getExtension('WEBGL_lose_context')?.loseContext()
      if (!/llvmpipe|swiftshader|software/i.test(String(renderer))) setWebglReady(true)
    } catch {
      setWebglReady(false)
    }
  }, [])

  return (
    <div className="hero-scene" aria-hidden="true">
      {webglReady ? (
        <GraphicsBoundary fallback={<StaticBookScene />}>
          <Canvas camera={{ position: [3.4, 2.3, 4.9], fov: 36 }} dpr={[1, 1.5]}>
            <ambientLight intensity={1.5} />
            <directionalLight position={[3, 5, 4]} intensity={2.4} castShadow />
            <pointLight position={[-3, 1, -2]} color="#c69a64" intensity={20} />
            <FloatingVolumes />
          </Canvas>
        </GraphicsBoundary>
      ) : <StaticBookScene />}
      <div className="scene-caption"><span>THE WRITTEN LIFE</span><span>MEMPHIS, TN</span></div>
    </div>
  )
}

function BookCover({ book, compact = false }: { book: Book; compact?: boolean }) {
  return (
    <div className={`book-cover tone-${book.coverTone} ${compact ? 'book-cover-compact' : ''}`} style={{ '--cover-color': coverColors[book.coverTone] ?? coverColors.blue } as CSSProperties}>
      {book.image ? <img className={`official-book-cover${book.slug === 'interview-with-ed-bland' ? ' official-book-cover-spread' : ''}`} src={book.image} alt={`Cover of ${book.title} by James Gholson Jr.`} loading="lazy" decoding="async" /> : <>
        <div className="cover-topline">JAMES GHOLSON, JR.</div>
        <div className="cover-art" aria-hidden="true">
          <span className="cover-orbit cover-orbit-one" />
          <span className="cover-orbit cover-orbit-two" />
          <span className="cover-mark">{book.coverTone === 'ochre' ? '1864' : book.coverTone === 'blue' ? 'JG' : '·'}</span>
        </div>
        <div className="cover-copy">
          <span className="cover-label">{book.coverLabel || book.category || 'A BOOK'}</span>
          <span className="cover-title">{book.title}</span>
          {book.subtitle && <span className="cover-subtitle">{book.subtitle}</span>}
        </div>
        <span className="cover-bottom">JGHOLSON · {book.category?.toUpperCase() || 'WRITING'}</span>
      </>}
    </div>
  )
}

export function AuthorExperience({ author, books }: { author: Author; books: Book[] }) {
  const [selected, setSelected] = useState<Book | null>(null)
  const heroRef = useRef<HTMLElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set('.reveal-up', { clearProps: 'all' })
        gsap.set('.hero-scene', { opacity: 1, scale: 1, rotate: 0 })
        return
      }
      gsap.fromTo('.reveal-up', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.12 })
      gsap.fromTo('.hero-scene', { opacity: 0, scale: 0.94, rotate: 1.5 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.4, ease: 'power3.out', delay: 0.18 })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!selected || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [selected])

  const openBook = (book: Book, event: MouseEvent<HTMLButtonElement>) => {
    triggerRef.current = event.currentTarget
    setSelected(book)
  }
  const closeBook = () => {
    setSelected(null)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }
  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) closeBook()
  }

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="James Gholson home">JG<span>.</span></a>
        <nav aria-label="Main navigation">
          <a href="#books">Books</a>
          <a href="#about">About</a>
          <a className="nav-link" href={author.amazonStore} target="_blank" rel="noreferrer">Amazon <ArrowUpRight size={14} /></a>
        </nav>
      </header>

      <section id="home" className="hero" ref={heroRef}>
        <div className="hero-copy">
          <p className="eyebrow reveal-up"><span /> AUTHOR · EDUCATOR · MUSICIAN</p>
          <h1 className="reveal-up">Stories shaped<br />by <em>history</em> &amp; sound.</h1>
          <p className="hero-intro reveal-up">The work of {author.name}, a musician, teacher, and storyteller whose writing moves between the concert hall and the American past.</p>
          <div className="hero-actions reveal-up">
            <a className="button button-dark" href="#books">Explore the books <ArrowDown size={16} /></a>
            <a className="text-link" href="#about">Meet the author <ArrowUpRight size={15} /></a>
          </div>
          <div className="hero-footnote reveal-up"><span>01 — {String(books.length).padStart(2, '0')}</span><span>A lifetime in music &amp; letters</span></div>
        </div>
        <BookScene />
        <span className="hero-index">JAMES<br />GHOLSON<br /><b>JR.</b></span>
      </section>

      <section id="books" className="books-section">
        <div className="section-heading">
          <div><p className="eyebrow">THE LIBRARY</p><h2>Books for the <em>curious.</em></h2></div>
          <p className="section-note">Music, memory, and the people history leaves out.<br />Select a title to learn more.</p>
        </div>
        <div className="book-grid" ref={cardsRef}>
          {books.map((book, index) => (
            <button className="book-card" key={book.slug} onClick={(event) => openBook(book, event)} aria-label={`View ${book.title}`}>
              <div className="book-card-cover"><BookCover book={book} /></div>
              <div className="book-meta"><span>{String(index + 1).padStart(2, '0')} / {String(books.length).padStart(2, '0')}</span><ArrowUpRight size={16} /></div>
              <h3>{book.title}</h3>
              <p>{book.category || 'A work by James Gholson Jr.'}</p>
            </button>
          ))}
        </div>
      </section>

      <section id="about" className="about-section">
        <div className="about-monogram" aria-label={author.portrait ? `Portrait of ${author.name}` : `${author.name} initials`}>
          {author.portrait ? <img className="author-portrait" src={author.portrait} alt={`Portrait of ${author.name}`} /> : <><span>JG</span><i>DMA</i></>}
        </div>
        <div className="about-copy">
          <p className="eyebrow">A LIFE IN MUSIC &amp; WORDS</p>
          <h2>Meet James<br /><em>Gholson, Jr.</em></h2>
          <p className="about-bio">{author.bio?.split('\n\n')[0] || 'A musician, educator, and writer whose work bridges the performing arts and American history.'}</p>
          <div className="credentials">
            <div><strong>{author.credentials || 'DMA'}</strong><span>Doctor of Musical Arts</span></div>
            <div><strong>{author.location || 'Memphis, Tennessee'}</strong><span>Based in Tennessee</span></div>
            <div><strong>2007</strong><span>University of Memphis FLAME Award</span></div>
          </div>
          <div className="about-links">
            {author.website && <a className="button button-outline" href={author.website} target="_blank" rel="noreferrer">Visit UNITUS.org <ArrowUpRight size={15} /></a>}
            <a className="text-link" href={author.amazonStore} target="_blank" rel="noreferrer">Full biography on Amazon <ArrowUpRight size={15} /></a>
          </div>
        </div>
      </section>

      <footer className="site-footer"><a className="wordmark" href="#home">JG<span>.</span></a><p>© {new Date().getFullYear()} James Gholson, Jr.</p><a href={author.amazonStore} target="_blank" rel="noreferrer">Find his books on Amazon <ArrowUpRight size={14} /></a></footer>

      {selected && (
        <dialog ref={dialogRef} className="book-dialog" onCancel={(event) => { event.preventDefault(); closeBook() }} onClick={onDialogClick} aria-labelledby="book-dialog-title">
          <div className="dialog-panel">
            <button className="dialog-close" onClick={closeBook} aria-label="Close book details"><X size={18} /></button>
            <div className="dialog-cover"><BookCover book={selected} /></div>
            <div className="dialog-copy"><p className="eyebrow">{selected.category || 'A BOOK BY JAMES GHOLSON, JR.'}</p><h2 id="book-dialog-title">{selected.title}</h2>{selected.subtitle && <p className="dialog-subtitle">{selected.subtitle}</p>}<p className="dialog-description">{selected.description || 'A published title by James Gholson Jr. Find current formats and availability on Amazon.'}</p><a className="button button-dark" href={selected.amazonUrl || author.amazonStore} target="_blank" rel="noreferrer">Find on Amazon <ArrowUpRight size={16} /></a><span className="dialog-note"><BookOpen size={14} /> Formats and availability may vary by retailer.</span></div>
          </div>
        </dialog>
      )}
    </main>
  )
}
