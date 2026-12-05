(() => {
  const content = window.__JG_CONTENT__
  if (!content) return

  const run = () => {
  const { author, books } = content
  const normalize = (value) => (value || '').replace(/\s+/g, ' ').trim()
  const main = document.querySelector('.framer-Xug43')
  if (!main) return
  const headingText = normalize(main.querySelector('h1')?.textContent)
  if (document.documentElement.dataset.jgRebranded === 'true' && !/^Step into the World of Magic/.test(headingText)) return

  const findHeading = (text) =>
    [...main.querySelectorAll('h1, h2, h3')].find((heading) => normalize(heading.textContent) === text)

  const rootSection = (element) => {
    let current = element
    while (current?.parentElement && current.parentElement !== main) current = current.parentElement
    return current?.parentElement === main ? current : null
  }

  const getCover = (book) => book.image || `/book-covers/${book.slug}.jpg`
  const removeEditorChrome = () => {
    document.querySelectorAll('#__framer-badge-container, #__framer-editorbar-container, iframe[id="__framer-editorbar"], #template-overlay').forEach((element) => element.remove())
  }

  const style = document.getElementById('jg-rebrand-inline-styles') || document.createElement('style')
  style.id = 'jg-rebrand-inline-styles'
  style.textContent = `
    .jg-accent { color: #e5a34f; }
    .jg-hero-media { width: min(100%, 1100px); margin: 0 auto 30px; overflow: hidden; border-radius: 16px; }
    .jg-hero-media img { display: block; width: 100%; max-height: 360px; aspect-ratio: 16 / 7; object-fit: cover; object-position: center; }
    .jg-gallery-nav-link { color: #f3e8d9 !important; font: inherit; text-decoration: none !important; }
    .jg-gallery-nav-link:focus-visible { outline: 2px solid #e5a34f; outline-offset: 4px; }
    .jg-author-meta { margin-top: 8px !important; color: #b17a72 !important; font-family: "Instrument Sans", sans-serif !important; font-size: 14px !important; letter-spacing: .08em; }
    .jg-book-list { display: block !important; width: 100% !important; max-width: none !important; }
    .jg-book-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr)); gap: 24px; width: min(1160px, calc(100% - 48px)); margin: 42px auto 72px; }
    .jg-book-card { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid rgba(243,232,217,.13); border-radius: 18px; background: #211d1a; color: #f3e8d9; opacity: 0; transform: translateY(22px); transition: opacity .65s ease, transform .65s cubic-bezier(.2,.7,.2,1), box-shadow .3s ease; }
    .jg-book-card.is-visible { opacity: 1; transform: translateY(0); }
    .jg-book-card:hover { transform: translateY(-5px); box-shadow: 0 18px 40px rgba(23,20,19,.2); }
    .jg-book-art { display: grid; place-items: center; aspect-ratio: 4 / 3; padding: 24px; overflow: hidden; background: #2a2521; }
    .jg-book-art img { display: block; width: auto; height: 100%; max-width: 100%; object-fit: contain; box-shadow: 0 14px 24px rgba(0,0,0,.24); }
    .jg-book-copy { display: flex; flex: 1; flex-direction: column; align-items: flex-start; gap: 10px; padding: 20px 20px 22px; }
    .jg-book-category { margin: 0; color: #e5a34f; font: 600 11px/1.4 "Instrument Sans", sans-serif; letter-spacing: .1em; text-transform: uppercase; }
    .jg-book-card h3 { margin: 0; color: #f3e8d9; font: 500 22px/1.2 "Playfair Display", Georgia, serif; }
    .jg-book-subtitle { margin: 0; color: #d7c8b8; font: 14px/1.5 "Instrument Sans", sans-serif; }
    .jg-book-description { margin: 0; color: #c8bdb1; font: 14px/1.65 "Instrument Sans", sans-serif; }
    .jg-book-link { display: inline-flex; align-items: center; justify-content: center; min-height: 42px; margin-top: auto; padding: 0 16px; border-radius: 999px; background: #e5a34f; color: #171413; font: 600 13px/1 "Instrument Sans", sans-serif; text-decoration: none; transition: background .2s ease, transform .2s ease; }
    .jg-book-link:hover { transform: translateY(-2px); background: #f3e8d9; }
    .jg-faq-answer { max-height: 0; overflow: hidden; padding: 0 20px; color: #51443c; font: 15px/1.7 "Instrument Sans", sans-serif; opacity: 0; transition: max-height .35s ease, opacity .25s ease, padding .35s ease; }
    .jg-faq-answer.is-open { padding: 0 20px 18px; opacity: 1; }
    .jg-faq-answer p { margin: 0; }
    .jg-contact-panel { display: grid; justify-items: center; gap: 16px; max-width: 720px; margin: 0 auto; padding: clamp(28px, 6vw, 72px); text-align: center; }
    .jg-contact-panel h3 { margin: 0; color: #f3e8d9; font: 500 clamp(32px, 5vw, 56px)/1.15 "Playfair Display", Georgia, serif; }
    .jg-contact-panel p { max-width: 520px; margin: 0; color: #d5c7b8; font: 15px/1.7 "Instrument Sans", sans-serif; }
    .jg-contact-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px; }
    .jg-contact-links a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border: 1px solid #b17a72; border-radius: 999px; color: #f3e8d9; font: 600 13px/1 "Instrument Sans", sans-serif; text-decoration: none; }
    .jg-contact-links a:first-child { border-color: #e5a34f; background: #e5a34f; color: #171413; }
    .jg-site-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; padding: 28px clamp(24px, 7vw, 100px); color: #f3e8d9; font: 13px/1.6 "Instrument Sans", sans-serif; }
    .jg-site-footer p { margin: 0; }
    .jg-site-footer a { color: #e5a34f; text-decoration: none; }
    .jg-site-footer a:hover { color: #f3e8d9; }
    #main .jg-reader-reviews { padding: clamp(48px, 8vw, 96px) 24px; background: #171413; color: #f3e8d9; }
    #main .jg-reader-reviews > .jg-reviews-inner, #main .jg-gallery-inner { width: min(1120px, 100%); margin: 0 auto; }
    #main .jg-reader-reviews h2, #main .jg-gallery h2 { margin: 0; color: #f3e8d9; font: 500 clamp(32px, 5vw, 54px)/1.12 "Playfair Display", Georgia, serif; text-wrap: balance; }
    .jg-reviews-intro { max-width: 620px; margin: 16px 0 28px; color: #d5c7b8; font: 15px/1.7 "Instrument Sans", sans-serif; }
    .jg-reviews-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px; }
    .jg-review-card { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; padding: 24px; border: 1px solid rgba(243,232,217,.16); border-radius: 14px; background: #211d1a; }
    .jg-review-source { margin: 0; color: #e5a34f; font: 600 11px/1.4 "Instrument Sans", sans-serif; letter-spacing: .1em; text-transform: uppercase; }
    .jg-review-card h3 { margin: 0; color: #f3e8d9; font: 500 24px/1.2 "Playfair Display", Georgia, serif; }
    .jg-review-stars { color: #e5a34f; font: 20px/1 "Instrument Sans", sans-serif; letter-spacing: .08em; }
    .jg-review-rating { margin: 0; color: #f3e8d9; font: 600 15px/1.5 "Instrument Sans", sans-serif; }
    .jg-review-excerpt { margin: 0; color: #d5c7b8; font: 15px/1.7 "Instrument Sans", sans-serif; }
    .jg-review-link { margin-top: auto; color: #e5a34f; font: 600 14px/1.5 "Instrument Sans", sans-serif; text-underline-offset: 4px; }
    #main .jg-gallery { padding: clamp(48px, 8vw, 96px) 24px; background: #211d1a; color: #f3e8d9; }
    .jg-gallery-intro { margin: 14px 0 28px; color: #d5c7b8; font: 15px/1.7 "Instrument Sans", sans-serif; }
    .jg-author-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .jg-author-gallery figure { min-width: 0; margin: 0; overflow: hidden; border-radius: 14px; background: #171413; }
    .jg-author-gallery figure:nth-child(2) { grid-column: span 2; }
    .jg-author-gallery img { display: block; width: 100%; height: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
    .jg-author-gallery figure:first-child img, .jg-author-gallery figure:last-child img { aspect-ratio: 3 / 4; }
    .jg-author-gallery figcaption { padding: 12px 14px; color: #d5c7b8; font: 13px/1.5 "Instrument Sans", sans-serif; }
    .jg-review-link:focus-visible { outline: 2px solid #e5a34f; outline-offset: 4px; }
    @media (max-width: 600px) {
      nav { max-width: calc(100vw - 24px) !important; flex-wrap: wrap !important; justify-content: center !important; }
      .jg-hero-title { max-width: 13ch; margin-inline: auto; font-size: clamp(36px, 10vw, 48px) !important; line-height: 1.04 !important; text-align: center; }
      .jg-book-grid { width: calc(100% - 36px); grid-template-columns: 1fr; gap: 18px; margin: 28px auto 52px; }
      .jg-book-art { aspect-ratio: 5 / 3; }
      .jg-book-copy { padding: 18px; }
      .jg-author-gallery { grid-template-columns: 1fr; gap: 14px; }
      .jg-author-gallery figure:nth-child(2) { grid-column: auto; }
      .jg-author-gallery figure:first-child img, .jg-author-gallery figure:last-child img, .jg-author-gallery img { aspect-ratio: 4 / 3; }
      #main .jg-reader-reviews, #main .jg-gallery { padding-inline: 18px; }
      .jg-review-card { padding: 20px; }
      .jg-site-footer { align-items: flex-start; flex-direction: column; gap: 10px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .jg-book-card, .jg-book-link, .jg-faq-answer { transition: none !important; }
      .jg-book-card { opacity: 1 !important; transform: none !important; }
    }
  `
  document.head.append(style)

  const nav = document.querySelector('#main nav') || document.querySelector('nav')
  if (nav) {
    nav.querySelectorAll('a').forEach((link) => {
      const label = normalize(link.textContent)
      if (label === 'Blog') {
        link.remove()
        return
      }
      const destinations = { Home: '#main', About: '#about', Books: '#books', Gallery: '#jg-gallery', Faq: '#faq', FAQ: '#faq', Contact: '#contact' }
      if (label in destinations) {
        link.href = destinations[label]
        const labelNode = [...link.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)
        const nextLabel = label === 'Faq' || label === 'FAQ' ? 'Questions' : label
        if (labelNode) labelNode.textContent = nextLabel
        else link.append(document.createTextNode(nextLabel))
      }
    })
    if (!Array.from(nav.querySelectorAll('a')).some((link) => normalize(link.textContent) === 'Gallery')) {
      const galleryLink = document.createElement('a')
      galleryLink.className = 'jg-gallery-nav-link'
      galleryLink.href = '#jg-gallery'
      galleryLink.textContent = 'Gallery'
      nav.append(galleryLink)
    }
  }

  document.querySelectorAll('p').forEach((paragraph) => {
    if (/Raed My Books|Read My Books/i.test(normalize(paragraph.textContent))) {
      paragraph.textContent = author.name
    }
  })

  const heroHeading = main.querySelector('h1')
  if (heroHeading) {
    heroHeading.classList.add('jg-hero-title')
    heroHeading.innerHTML = 'Stories shaped by <span class="jg-accent">history &amp; sound.</span>'
  }
  const heroRoot = heroHeading && rootSection(heroHeading)
  const heroImage = main.querySelector('[aria-label="Animated image switcher"] img')
  const switcherPlaceholder = [...main.querySelectorAll('*')].find((element) =>
    element.childElementCount === 0 && normalize(element.textContent).toLowerCase() === 'add images to start the switcher'
  )
  if (switcherPlaceholder) {
    const placeholderContainer = switcherPlaceholder.parentElement
    if (placeholderContainer && !placeholderContainer.contains(heroHeading) && normalize(placeholderContainer.textContent) === normalize(switcherPlaceholder.textContent)) {
      placeholderContainer.remove()
    } else {
      switcherPlaceholder.remove()
    }
  }
  if (heroImage) {
    heroImage.src = '/author-hero.png'
    heroImage.alt = 'An open book and clarinet on a desk'
    heroImage.removeAttribute('srcset')
    heroImage.style.objectFit = 'cover'
    heroImage.style.objectPosition = 'center center'
  }
  let heroMedia = main.querySelector('.jg-hero-media')
  if (!heroMedia && heroHeading) {
    heroMedia = document.createElement('div')
    heroMedia.className = 'jg-hero-media'
    heroHeading.insertAdjacentElement('beforebegin', heroMedia)
  }
  if (heroMedia && !heroMedia.querySelector('img')) {
    const image = document.createElement('img')
    image.src = '/author-hero.png'
    image.alt = 'An open book and clarinet on a desk'
    image.decoding = 'async'
    image.fetchPriority = 'high'
    heroMedia.append(image)
  }
  if (heroRoot) {
    heroRoot.querySelectorAll('p').forEach((paragraph) => {
      const text = normalize(paragraph.textContent)
      if (/Raed My Books|Read My Books/i.test(text)) paragraph.textContent = author.name
      if (/Journey through|Every story is crafted/i.test(text)) {
        paragraph.textContent = 'Discover books shaped by American history and a lifetime in music—from Civil War-era Memphis to the clarinet and the concert stage.'
      }
      if (/Read Books/i.test(text)) paragraph.textContent = 'Explore the Books'
    })
    heroRoot.querySelectorAll('a').forEach((link) => {
      if (/book/i.test(normalize(link.textContent))) link.href = '#books'
    })
  }

  const about = document.querySelector('#about')
  if (about) {
    const heading = about.querySelector('h2')
    const name = about.querySelector('h3')
    if (heading) heading.textContent = 'About the Author'
    if (name) {
      name.textContent = author.name
      const meta = name.nextElementSibling?.classList.contains('jg-author-meta')
        ? name.nextElementSibling
        : document.createElement('p')
      meta.className = 'jg-author-meta'
      meta.textContent = [author.credentials, author.location].filter(Boolean).join(' · ')
      if (meta.parentElement !== name.parentElement) name.insertAdjacentElement('afterend', meta)
    }
    const bio = about.querySelector('.framer-1z0vptb')
    const paragraphs = bio ? [...bio.querySelectorAll('p')] : []
    if (paragraphs.length) {
      paragraphs[0].textContent = author.bio || 'A musician, educator, and writer whose work bridges performance and American history.'
      paragraphs.slice(1).forEach((paragraph) => paragraph.remove())
    }
    const portrait = about.querySelector('img')
    if (portrait && author.portrait) {
      portrait.src = author.portrait
      portrait.alt = `Portrait of ${author.name}`
      portrait.removeAttribute('srcset')
    }
  }

  const bookSection = document.querySelector('#books')
  if (bookSection) {
    const heading = bookSection.querySelector('h2')
    if (heading) heading.textContent = 'Books by James Gholson Jr.'
    const bookList = bookSection.querySelector('.framer-azsa6u') || bookSection.firstElementChild?.children[1]
    if (bookList) {
      bookList.classList.add('jg-book-list')
      bookList.replaceChildren()
      const grid = document.createElement('div')
      grid.className = 'jg-book-grid'
      books.forEach((book, index) => {
        const card = document.createElement('article')
        card.className = 'jg-book-card'
        card.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`

        const art = document.createElement('div')
        art.className = 'jg-book-art'
        const cover = document.createElement('img')
        cover.src = getCover(book)
        cover.alt = `Cover of ${book.title} by ${author.name}`
        cover.onerror = () => {
          cover.onerror = null
          const localCover = `/book-covers/${book.slug}.jpg`
          if (cover.getAttribute('src') !== localCover) cover.src = localCover
        }
        cover.loading = 'lazy'
        cover.decoding = 'async'
        art.append(cover)

        const copy = document.createElement('div')
        copy.className = 'jg-book-copy'
        const category = document.createElement('p')
        category.className = 'jg-book-category'
        category.textContent = book.category || 'Book'
        const title = document.createElement('h3')
        title.textContent = book.title
        copy.append(category, title)
        if (book.subtitle) {
          const subtitle = document.createElement('p')
          subtitle.className = 'jg-book-subtitle'
          subtitle.textContent = book.subtitle
          copy.append(subtitle)
        }
        const description = document.createElement('p')
        description.className = 'jg-book-description'
        description.textContent = book.description || 'Description coming soon.'
        copy.append(description)
        const purchaseLink = document.createElement('a')
        purchaseLink.className = 'jg-book-link'
        purchaseLink.href = book.amazonUrl || author.amazonStore
        purchaseLink.target = '_blank'
        purchaseLink.rel = 'noreferrer'
        purchaseLink.textContent = 'Find on Amazon'
        copy.append(purchaseLink)
        card.append(art, copy)
        grid.append(card)
      })
      bookList.append(grid)

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          })
        }, { rootMargin: '0px 0px -8% 0px' })
        grid.querySelectorAll('.jg-book-card').forEach((card) => observer.observe(card))
      } else {
        grid.querySelectorAll('.jg-book-card').forEach((card) => card.classList.add('is-visible'))
      }
    }
  }

  const testimonialHeading = findHeading('What People are Saying')
  const testimonialSection = testimonialHeading && rootSection(testimonialHeading)
  if (testimonialSection) {
    testimonialSection.classList.add('jg-reader-reviews')
    const inner = document.createElement('div')
    inner.className = 'jg-reviews-inner'
    testimonialHeading.textContent = 'Reader reviews'
    const intro = document.createElement('p')
    intro.className = 'jg-reviews-intro'
    intro.textContent = 'Positive Amazon reader ratings currently listed for James’s books. Follow the source to read the original customer reviews.'
    const grid = document.createElement('div')
    grid.className = 'jg-reviews-grid'
    ;(content.reviews || []).forEach((review) => {
      const card = document.createElement('article')
      card.className = 'jg-review-card'
      const retailer = document.createElement('p')
      retailer.className = 'jg-review-source'
      retailer.textContent = review.retailer
      const title = document.createElement('h3')
      title.textContent = review.bookTitle
      const stars = document.createElement('span')
      stars.className = 'jg-review-stars'
      stars.textContent = '★★★★★'
      stars.setAttribute('role', 'img')
      stars.setAttribute('aria-label', `${review.rating} out of 5 stars`)
      const rating = document.createElement('p')
      rating.className = 'jg-review-rating'
      rating.textContent = `${Number(review.rating).toFixed(1)} / 5 · ${review.reviewCount} customer ${review.reviewCount === 1 ? 'review' : 'reviews'}`
      card.append(retailer, title, stars, rating)
      if (review.excerpt) {
        const excerpt = document.createElement('blockquote')
        excerpt.className = 'jg-review-excerpt'
        excerpt.textContent = `“${review.excerpt}”`
        card.append(excerpt)
      }
      const link = document.createElement('a')
      link.className = 'jg-review-link'
      link.href = review.retailerUrl
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.textContent = review.excerpt ? 'Read the original review' : 'Read customer reviews'
      card.append(link)
      grid.append(card)
    })
    inner.append(testimonialHeading, intro, grid)
    testimonialSection.replaceChildren(inner)
  }

  const galleryHeading = findHeading('Gallery')
  const gallerySection = galleryHeading && rootSection(galleryHeading)
  if (gallerySection) {
    gallerySection.id = 'jg-gallery'
    gallerySection.classList.add('jg-gallery')
    galleryHeading.textContent = 'James Gholson, in focus'
    const inner = document.createElement('div')
    inner.className = 'jg-gallery-inner'
    const intro = document.createElement('p')
    intro.className = 'jg-gallery-intro'
    intro.textContent = 'A life in music, teaching, and storytelling.'
    const grid = document.createElement('div')
    grid.className = 'jg-author-gallery'
    ;(author.gallery || []).forEach((item) => {
      const figure = document.createElement('figure')
      const image = document.createElement('img')
      image.src = item.image
      image.alt = item.alt
      image.loading = 'lazy'
      image.decoding = 'async'
      const caption = document.createElement('figcaption')
      caption.textContent = item.caption || item.alt
      figure.append(image, caption)
      grid.append(figure)
    })
    inner.append(galleryHeading, intro, grid)
    gallerySection.replaceChildren(inner)
  }

  const faq = document.querySelector('#faq')
  if (faq) {
    const heading = faq.querySelector('h2')
    const subheading = faq.querySelector('h3')
    if (heading) heading.textContent = 'Reader Questions'
    if (subheading) subheading.textContent = 'A little more about the books'
    const intro = [...faq.querySelectorAll('p')].find((paragraph) => /common question/i.test(paragraph.textContent || ''))
    if (intro) intro.textContent = 'A few useful details about James and his work.'

    const questions = [
      ['What informs James’s writing?', 'His work draws on a life in music and an interest in American history. His first novel, Feets, is set in Civil War-era Memphis.'],
      ['What is Feets about?', 'Roche, an apprentice blacksmith in Civil War-era Memphis, makes a discovery at Fort Pillow that leads him to join the Union Army and fight at the Second Battle of Nashville.'],
      ['What kinds of books are in the library?', 'The catalog includes historical fiction, novels, music titles, and an interview about hip-hop. Each title below has its own description and retailer link.'],
      ['What is The Seasoned Clarinetist about?', 'It is a musician’s guide to a lifetime at the instrument. James Gholson is a retired clarinet professor and former principal clarinetist of the Memphis Symphony.'],
      ['Where can readers find the complete catalog?', 'Browse all eleven titles in the book section or visit James’s Amazon author page for current formats and availability.'],
    ]
    faq.querySelectorAll('h4').forEach((question, index) => {
      const entry = questions[index]
      if (!entry) return
      question.textContent = entry[0]
      const row = question.closest('[data-framer-name]') || question.parentElement?.parentElement?.parentElement?.parentElement
      if (!row) return
      row.setAttribute('role', 'button')
      row.setAttribute('tabindex', '0')
      row.setAttribute('aria-expanded', 'false')
      const answer = row.querySelector('.jg-faq-answer') || document.createElement('div')
      answer.className = 'jg-faq-answer'
      answer.setAttribute('aria-hidden', 'true')
      const paragraph = answer.querySelector('p') || document.createElement('p')
      paragraph.textContent = entry[1]
      if (!paragraph.parentElement) answer.append(paragraph)
      if (!answer.parentElement) row.append(answer)
      if (row.dataset.jgFaqReady !== 'true') {
        const toggle = () => {
          const isOpen = row.getAttribute('aria-expanded') === 'true'
          row.setAttribute('aria-expanded', String(!isOpen))
          answer.setAttribute('aria-hidden', String(isOpen))
          answer.classList.toggle('is-open', !isOpen)
          answer.style.maxHeight = isOpen ? '0px' : `${answer.scrollHeight + 20}px`
        }
        row.addEventListener('click', toggle)
        row.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          toggle()
        })
        row.dataset.jgFaqReady = 'true'
      }
    })
    faq.querySelectorAll('p').forEach((paragraph) => {
      if (!/Want to Reach Out\?/i.test(paragraph.textContent || '')) return
      paragraph.textContent = 'Browse James’s books'
      const link = paragraph.closest('a')
      if (link) {
        link.href = author.amazonStore
        link.target = '_blank'
        link.rel = 'noreferrer'
      }
    })
  }

  const blogHeading = findHeading('Posts From My Blog')
  const blogSection = blogHeading && rootSection(blogHeading)
  blogSection?.remove()

  const contact = document.querySelector('#contact')
  if (contact) {
      const heading = contact.querySelector('h2')
      if (heading) heading.textContent = 'Contact'
      const panel = contact.children[1]
      if (panel) {
        panel.classList.add('jg-contact-panel')
        panel.replaceChildren()
        const subheading = document.createElement('h3')
        subheading.textContent = author.name
        const description = document.createElement('p')
        description.textContent = author.email
          ? 'For professional inquiries, contact James by email.'
          : 'No direct contact details are currently published. Visit the official website for information.'
        const links = document.createElement('div')
        links.className = 'jg-contact-links'
        if (author.email) {
          const emailLink = document.createElement('a')
          emailLink.href = `mailto:${author.email}`
          emailLink.textContent = author.email
          links.append(emailLink)
        }
        if (author.website) {
          const websiteLink = document.createElement('a')
          websiteLink.href = author.website
          websiteLink.target = '_blank'
          websiteLink.rel = 'noopener noreferrer'
          websiteLink.textContent = 'Official website'
          links.append(websiteLink)
        }
        panel.append(subheading, description, links)
      }
  }

  const footer = document.querySelector('.framer-tjfw8h')
  if (footer) {
    footer.classList.add('jg-site-footer')
    footer.replaceChildren()
    const copyright = document.createElement('p')
    copyright.textContent = `© ${new Date().getFullYear()} ${author.name}`
    const location = document.createElement('p')
    location.textContent = author.location || 'Memphis, Tennessee'
    const catalogLink = document.createElement('a')
    catalogLink.href = author.amazonStore
    catalogLink.target = '_blank'
    catalogLink.rel = 'noreferrer'
    catalogLink.textContent = 'Browse the book catalog'
    footer.append(copyright, location, catalogLink)
  }

  main.querySelectorAll('img').forEach((image) => {
    if (image.closest('.jg-book-grid') || image.closest('#about') || (gallerySection && gallerySection.contains(image))) return
    if (image.closest('[aria-label="Animated image switcher"]')) {
      if (image.getAttribute('src') !== '/author-hero.png' || image.hasAttribute('srcset')) {
        image.src = '/author-hero.png'
        image.alt = 'An open book and clarinet on a desk'
        image.removeAttribute('srcset')
      }
      return
    }
    if (image.src.includes('/assets/images/') || image.src.includes('framerusercontent.com/images/')) {
      image.src = author.portrait || getCover(books[0] || { slug: 'the-seasoned-clarinetist' })
      image.removeAttribute('srcset')
      image.alt = `${author.name} and his published work`
    }
  })

  removeEditorChrome()
  window.__JG_CHROME_OBSERVER?.disconnect()
  const chromeObserver = new MutationObserver(removeEditorChrome)
  window.__JG_CHROME_OBSERVER = chromeObserver
  chromeObserver.observe(document.body, { childList: true, subtree: true })
  window.setTimeout(() => chromeObserver.disconnect(), 10000)
  document.documentElement.dataset.jgRebranded = 'true'

  window.__JG_IMAGE_OBSERVER?.disconnect()
  const observer = new MutationObserver(() => {
    document.querySelectorAll('img').forEach((image) => {
      if (image.closest('.jg-book-grid') || image.closest('#about') || (gallerySection && gallerySection.contains(image))) return
      if (image.closest('[aria-label="Animated image switcher"]')) {
        if (image.getAttribute('src') !== '/author-hero.png' || image.hasAttribute('srcset')) {
          image.src = '/author-hero.png'
          image.alt = 'An open book and clarinet on a desk'
          image.removeAttribute('srcset')
        }
        return
      }
      if (image.src.includes('/assets/images/') || image.src.includes('framerusercontent.com/images/')) {
        image.src = author.portrait || getCover(books[0] || { slug: 'the-seasoned-clarinetist' })
        image.removeAttribute('srcset')
      }
    })
  })
  window.__JG_IMAGE_OBSERVER = observer
  observer.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] })
  }

  const start = () => {
    let recoveryScheduled = false
    let hydrationWaitTimer = null
    const applyAfterHydration = () => {
      const heading = document.querySelector('.framer-Xug43 h1')
      if (!heading) return
      const isTemplateHeading = /^Step into the World of Magic/.test((heading.textContent || '').trim())
      if (document.documentElement.dataset.jgRebranded === 'true' && !isTemplateHeading) return
      const main = document.querySelector('.framer-Xug43')
      const framerNodes = main ? [main, ...main.querySelectorAll('*')].filter((element) => String(element.className).includes('framer-')) : []
      const isHydrated = framerNodes.length > 0 && framerNodes.every((element) => Object.keys(element).some((key) => key.startsWith('__reactFiber$')))
      if (!isHydrated) {
        if (hydrationWaitTimer === null) {
          hydrationWaitTimer = window.setTimeout(() => {
            hydrationWaitTimer = null
            applyAfterHydration()
          }, 100)
        }
        return
      }
      if (recoveryScheduled) return
      recoveryScheduled = true
      window.requestAnimationFrame(() => {
        recoveryScheduled = false
        run()
      })
    }
    const recoveryObserver = new MutationObserver(applyAfterHydration)
    recoveryObserver.observe(document.body, { childList: true, subtree: true, characterData: true })
    applyAfterHydration()
    window.setTimeout(() => recoveryObserver.disconnect(), 60000)
  }

  if (document.readyState === 'complete') window.setTimeout(start, 0)
  else window.addEventListener('load', () => window.setTimeout(start, 0), { once: true })
})()
