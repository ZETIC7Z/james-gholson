(() => {
  const content = window.__JG_CONTENT__
  if (!content) return

  const { author, books = [], reviews = [], posts = [] } = content
  let main = document.querySelector('.framer-Xug43')
  if (!main) return

  const publishedBooks = books
    .filter((book) => book.image && book.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder)
  const authorImageSources = [
    ...(author.portrait ? [{ image: author.portrait, alt: `Portrait of ${author.name}` }] : []),
    ...(author.gallery || []).filter((item) => item.image),
  ]
  const authorImages = authorImageSources.filter((item, index, items) =>
    items.findIndex((candidate) => candidate.image === item.image) === index,
  )
  if (!publishedBooks.length) return

  let headerBookIndex = 0
  let shelfBookOffset = 0
  let swipeStart = null

  const coverFor = (index) => publishedBooks[(index + publishedBooks.length) % publishedBooks.length]
  const galleryFor = (index) => authorImages[(index + authorImages.length) % authorImages.length]
  const setCoverBackground = (element, book) => {
    if (!element || !book) return
    const nextImage = `url("${book.image.replace(/"/g, '%22')}")`
    if (element.style.backgroundImage !== nextImage) element.style.backgroundImage = nextImage
    element.style.backgroundSize = 'contain'
    element.style.backgroundRepeat = 'no-repeat'
    element.style.backgroundPosition = 'center'
    element.dataset.jgBookCover = book.slug
    element.setAttribute('aria-label', `Cover of ${book.title} by ${author.name}`)
  }

  const updateHeaderSlideshow = () => {
    const switcher = main.querySelector('[aria-label*="switcher" i]')
    const image = switcher?.querySelector('img')
    if (!image) return

    const currentSrc = image.getAttribute('src') || ''
    const lastAppliedSrc = image.dataset.jgAppliedSrc
    if (lastAppliedSrc && currentSrc !== lastAppliedSrc) headerBookIndex = (headerBookIndex + 1) % publishedBooks.length
    const book = coverFor(headerBookIndex)
    if (currentSrc !== book.image) image.setAttribute('src', book.image)
    image.removeAttribute('srcset')
      image.alt = `Cover of ${book.title} by ${author.name}`
      image.style.objectFit = 'contain'
      image.style.objectPosition = 'center'
      image.dataset.jgBookCover = book.slug
    image.dataset.jgAppliedSrc = book.image

    if (image.dataset.jgRotationReady) return
    image.dataset.jgRotationReady = 'true'
    image.style.transition = 'opacity 260ms ease'
    window.setInterval(() => {
      headerBookIndex = (headerBookIndex + 1) % publishedBooks.length
      const nextBook = coverFor(headerBookIndex)
      image.style.opacity = '0'
      window.setTimeout(() => {
        image.alt = `Cover of ${nextBook.title} by ${author.name}`
        image.dataset.jgBookCover = nextBook.slug
        image.dataset.jgAppliedSrc = nextBook.image
        image.setAttribute('src', nextBook.image)
        requestAnimationFrame(() => { image.style.opacity = '1' })
      }, 260)
    }, 4200)
  }

  const updateBookshelf = () => {
    const section = main.querySelector('#books')
    if (!section) return
    const panels = [...section.querySelectorAll('[style]')].filter((element) =>
      getComputedStyle(element).backgroundImage.includes('url(') && !element.querySelector('img'),
    )
    const activePanelIndex = panels.reduce((largestIndex, panel, index) => {
      const current = panel.getBoundingClientRect()
      const largest = panels[largestIndex]?.getBoundingClientRect()
      return !largest || current.width * current.height > largest.width * largest.height ? index : largestIndex
    }, 0)
    panels.forEach((panel, index) => {
      setCoverBackground(panel, coverFor(shelfBookOffset + index))
      panel.style.backgroundSize = index === activePanelIndex ? 'contain' : 'cover'
    })

    if (section.dataset.jgSwipeReady) return
    section.dataset.jgSwipeReady = 'true'
    section.tabIndex = 0
    section.setAttribute('aria-label', `Bookshelf with ${publishedBooks.length} books. Swipe horizontally or use the arrow keys to browse.`)
    section.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return
      const openLink = event.target.closest('a[aria-label^="Open "]')
      const cover = event.target.closest('[data-jg-book-cover]')
      if (!openLink && !cover) return
      const activeCover = cover && cover.parentElement?.getBoundingClientRect().height > 100
        ? cover
        : [...section.querySelectorAll('[data-jg-book-cover]')].sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0]
      if (!openLink && (!cover || cover.parentElement?.getBoundingClientRect().height < 100)) return
      const book = publishedBooks.find((item) => item.slug === activeCover?.dataset.jgBookCover)
      if (!book) return
      event.preventDefault()
      event.stopPropagation()
      openDetailPage(book, 'book')
    }, true)
    section.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      shelfBookOffset = (shelfBookOffset + (event.key === 'ArrowRight' ? 1 : -1) + publishedBooks.length) % publishedBooks.length
      update()
    })
    section.addEventListener('pointerdown', (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('.framer-pwz27x-container')) return
      swipeStart = { x: event.clientX, y: event.clientY }
    })
    window.addEventListener('pointerup', (event) => {
      if (!swipeStart) return
      const deltaX = event.clientX - swipeStart.x
      const deltaY = event.clientY - swipeStart.y
      swipeStart = null
      if (Math.abs(deltaX) < 36 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return
      shelfBookOffset = (shelfBookOffset + (deltaX < 0 ? 1 : -1) + publishedBooks.length) % publishedBooks.length
      update()
    })
  }

  const updateAuthorImages = () => {
    const portrait = main.querySelector('#about img')
    if (portrait && author.portrait) {
      if (portrait.getAttribute('src') !== author.portrait) portrait.setAttribute('src', author.portrait)
      portrait.removeAttribute('srcset')
      portrait.alt = `Portrait of ${author.name}`
    }

    const galleryGroups = [
      main.querySelector('#gallery'),
      main.querySelector('#jg-gallery'),
      ...[...main.querySelectorAll('h1, h2, h3, h4')]
        .filter((heading) => /gallery/i.test(heading.textContent || ''))
        .map((heading) => {
          let section = heading
          while (section.parentElement && section.parentElement !== main) section = section.parentElement
          return section
        }),
    ].filter(Boolean)

    galleryGroups.forEach((group) => {
      const images = [...group.querySelectorAll('img')].filter((image) => image !== portrait)
      images.forEach((image, index) => {
        const item = galleryFor(index)
        if (!item) return
        if (image.getAttribute('src') !== item.image) image.setAttribute('src', item.image)
        image.removeAttribute('srcset')
        image.alt = item.alt || `James Gholson, author and clarinetist`
        image.style.width = '250px'
        image.style.height = '333.333px'
        image.style.objectFit = 'cover'
        image.style.objectPosition = 'center'
        image.dataset.jgAuthorImage = 'true'
      })
      const backgrounds = [...group.querySelectorAll('[style]')].filter((element) =>
        getComputedStyle(element).backgroundImage.includes('url(') && !element.querySelector('img'),
      )
      backgrounds.forEach((element, index) => {
        const item = galleryFor(index)
        if (!item) return
        const nextImage = `url("${item.image.replace(/"/g, '%22')}")`
        if (element.style.backgroundImage !== nextImage) element.style.backgroundImage = nextImage
        element.setAttribute('aria-label', item.alt || `James Gholson, author and clarinetist`)
        element.dataset.jgAuthorImage = 'true'
      })
    })
  }

  const closeDetailPage = (page) => {
    page?.remove()
    document.body.classList.remove('jg-detail-open')
  }

  const openDetailPage = ({ title, image, description, subtitle, amazonUrl, body, category }, type) => {
    if (document.querySelector('.jg-detail-page')) return
    const page = document.createElement('section')
    page.className = 'jg-detail-page'
    page.setAttribute('role', 'dialog')
    page.setAttribute('aria-modal', 'true')
    page.setAttribute('aria-labelledby', 'jg-detail-title')
    const opener = document.activeElement
    const close = document.createElement('button')
    close.className = 'jg-detail-close'
    close.type = 'button'
    close.setAttribute('aria-label', 'Close details')
    close.textContent = '×'
    close.addEventListener('click', () => {
      closeDetailPage(page)
      opener instanceof HTMLElement && opener.focus()
    })
    const cover = document.createElement('img')
    cover.className = 'jg-detail-cover'
    cover.src = image || ''
    cover.alt = `Cover of ${title} by ${author.name}`
    const content = document.createElement('div')
    content.className = 'jg-detail-content'
    const heading = document.createElement('p')
    heading.className = 'jg-detail-kicker'
    heading.textContent = type === 'book' ? 'Synopsis' : 'From the author'
    const titleElement = document.createElement('h1')
    titleElement.id = 'jg-detail-title'
    titleElement.textContent = title
    const summary = document.createElement('p')
    summary.className = 'jg-detail-summary'
    summary.textContent = description || subtitle || 'Visit the publisher listing for the complete description.'
    content.append(heading, titleElement, summary)
    if (type === 'post' && body) {
      const articleBody = document.createElement('p')
      articleBody.className = 'jg-detail-body'
      articleBody.textContent = body
      content.append(articleBody)
    }
    const retailer = document.createElement('a')
    retailer.className = 'jg-detail-retailer'
    retailer.href = amazonUrl || author.amazonStore || '#'
    retailer.target = '_blank'
    retailer.rel = 'noreferrer'
    retailer.textContent = type === 'book' ? 'View this book on Amazon ↗' : 'Browse James Gholson Jr.’s books ↗'
    content.append(retailer)
    page.append(close)
    if (image) page.append(cover)
    page.append(content)
    page.addEventListener('click', (event) => {
      if (event.target === page) closeDetailPage(page)
    })
    page.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDetailPage(page)
    })
    document.body.append(page)
    document.body.classList.add('jg-detail-open')
    close.focus()
  }

  const updateBlog = () => {
    const heading = [...main.querySelectorAll('h1, h2, h3')].find((element) => /Posts From My Blog/i.test(element.textContent || ''))
    if (!heading || !posts.length) return
    let section = heading
    while (section.parentElement && section.parentElement !== main) section = section.parentElement
    const candidates = [...section.querySelectorAll('a')].filter((link) => /Frostveil|Chronicler|Forgotten Kingdoms/i.test(link.textContent || ''))
    const post = posts[0]
    candidates.forEach((link, index) => {
      if (index > 0) {
        link.closest('[data-jg-post-card]')?.remove() || link.remove()
        return
      }
      const labels = [...link.querySelectorAll('p, span')]
      if (labels[0]) labels[0].textContent = post.category || 'FROM THE LIBRARY'
      if (labels[1]) labels[1].textContent = post.title
      link.setAttribute('aria-label', `Read ${post.title}`)
      link.href = `#article-${post.slug}`
      link.addEventListener('click', (event) => {
        event.preventDefault()
        openDetailPage(post, 'post')
      }, { once: true })
    })
    heading.textContent = 'Stories from the library'
  }

  const updateReviews = () => {
    const verifiedReviews = reviews
      .filter((review) => review.status === 'published' && review.rating >= 4)
      .sort((a, b) => a.sortOrder - b.sortOrder)
    if (!verifiedReviews.length) return

    const heading = [...main.querySelectorAll('h2')].find((element) => /What People are Saying|Reader ratings/i.test(element.textContent || ''))
    if (!heading) return
    let section = heading
    while (section.parentElement && section.parentElement !== main) section = section.parentElement
    const cards = [...section.querySelectorAll('[style*="min-width"]')]
    if (!cards.length) return

    cards.forEach((card, index) => {
      const review = verifiedReviews[index % verifiedReviews.length]
      const rating = Math.round(review.rating)
      const stars = [...card.querySelectorAll('span')].filter((element) => /^[★☆]$/.test(element.textContent?.trim() || ''))
      stars.forEach((star, starIndex) => {
        star.textContent = starIndex < rating ? '★' : '☆'
        star.style.fontFamily = 'Arial, sans-serif'
      })
      const ratingText = [...card.querySelectorAll('span')].find((element) => /\d(?:\.\d)?\s*\/\s*5/.test(element.textContent || ''))
      if (ratingText) ratingText.textContent = `${review.rating}/5`
      const quote = card.querySelector('p')
      if (quote) quote.textContent = `${review.reviewCount} reader rating${review.reviewCount === 1 ? '' : 's'} on ${review.retailer}.`
      const footer = card.lastElementChild
      const footerLabels = [...(footer?.querySelectorAll('span') || [])]
      if (footerLabels[0]) footerLabels[0].textContent = 'Reader ratings'
      if (footerLabels[1]) footerLabels[1].textContent = review.bookTitle
      card.querySelector('img')?.remove()
      card.setAttribute('aria-label', `${review.bookTitle}: ${review.rating} out of 5 from ${review.reviewCount} ${review.retailer} reader ratings`)
    })
    heading.textContent = 'Reader ratings'
  }

  const updateCopy = () => {
    document.title = `${author.name} — Author, Musician & Educator`
    const nav = main.querySelector('nav') || document.querySelector('nav')
    nav?.querySelectorAll('a').forEach((link) => {
      const label = (link.textContent || '').replace(/\s+/g, ' ').trim()
      if (/^gallery$/i.test(label)) link.remove()
      if (/^questions$/i.test(label)) link.textContent = 'Faq'
      if (/^home$/i.test(label)) link.href = '#main'
      if (/^about$/i.test(label)) link.href = '#about'
      if (/^books$/i.test(label)) link.href = '#books'
      if (/^faq$/i.test(label) || /^questions$/i.test(label)) link.href = '#faq'
      if (/^contact$/i.test(label)) link.href = '#contact'
    })

    const hero = main.querySelector('h1')
    if (hero && hero.textContent?.replace(/\s+/g, ' ').trim() !== 'Stories shaped by history & sound.') {
      hero.innerHTML = 'Stories shaped by <span>history &amp; sound.</span>'
    }

    const bookSection = main.querySelector('#books')
    const paragraphs = [...main.querySelectorAll('p')]
    paragraphs.forEach((paragraph) => {
      const text = (paragraph.textContent || '').replace(/\\s+/g, ' ').trim()
      if (/^Raed My Books$/i.test(text)) paragraph.textContent = `Read ${author.name}'s Books`
      if (/^Read Books$/i.test(text)) paragraph.textContent = 'Explore the Books'
      if (/Journey through|Every story is crafted/i.test(text)) {
        paragraph.textContent = 'Discover books shaped by American history and a lifetime in music—from Civil War-era Memphis to the clarinet and the concert stage.'
      }
    })
    const panels = [...(bookSection?.querySelectorAll('[data-jg-book-cover]') || [])]
    const activePanel = panels.sort((a, b) => {
      const rectA = a.getBoundingClientRect()
      const rectB = b.getBoundingClientRect()
      return rectB.width * rectB.height - rectA.width * rectA.height
    })[0]
    const activeBook = publishedBooks.find((book) => book.slug === activePanel?.dataset.jgBookCover) || coverFor(shelfBookOffset)
    const carouselTitle = bookSection?.querySelector('h3')
    if (carouselTitle && carouselTitle.textContent !== activeBook.title) carouselTitle.textContent = activeBook.title
    const carouselLink = bookSection?.querySelector('a[aria-label^="Open "]')
    if (carouselLink) {
      carouselLink.setAttribute('aria-label', `Open ${activeBook.title}`)
      carouselLink.setAttribute('href', activeBook.amazonUrl || author.amazonStore)
      carouselLink.setAttribute('target', '_blank')
      carouselLink.setAttribute('rel', 'noreferrer')
    }
    const carouselDescription = [...(bookSection?.querySelectorAll('p') || [])]
      .find((paragraph) => !/^Buy Books$/i.test(paragraph.textContent?.trim() || ''))
    const bookCopy = activeBook.subtitle || activeBook.description || ''
    if (carouselDescription && bookCopy && carouselDescription.textContent !== bookCopy) carouselDescription.textContent = bookCopy

    bookSection?.querySelectorAll('a').forEach((link) => {
      if (/buy books/i.test(link.textContent || '')) {
        link.href = author.amazonStore || 'https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG'
        link.target = '_blank'
        link.rel = 'noreferrer'
      }
    })

    const bio = typeof author.bio === 'string'
      ? author.bio.replace(/\*([^*]+)\*/g, '$1').replace(/\s+/g, ' ').trim()
      : ''
    const aboutParagraphs = [...(main.querySelector('#about')?.querySelectorAll('p') || [])]
    if (bio && aboutParagraphs[0] && aboutParagraphs[0].textContent?.trim() !== bio) aboutParagraphs[0].textContent = bio
    aboutParagraphs.slice(1).forEach((paragraph) => paragraph.remove())

    main.querySelectorAll('h2, h3, p, a, span').forEach((element) => {
      if (element.children.length === 0 && /Sophia Monroe/i.test(element.textContent || '')) {
        element.textContent = (element.textContent || '').replace(/Sophia Monroe/gi, author.name)
      }
    })
  }

  let scheduled = false
  const update = () => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      updateHeaderSlideshow()
      updateBookshelf()
      updateAuthorImages()
      updateReviews()
      updateBlog()
      updateCopy()
    })
  }

  let applyScheduled = false
  let hydrationWaitTimer = null
  const applyAfterHydration = () => {
    main = document.querySelector('.framer-Xug43')
    if (!main) return
    const framerNodes = [main, ...main.querySelectorAll('*')]
      .filter((element) => String(element.className).includes('framer-'))
    const hydrated = framerNodes.length > 0 && framerNodes.every((element) =>
      Object.keys(element).some((key) => key.startsWith('__reactFiber$'))
    )
    if (!hydrated) {
      if (hydrationWaitTimer === null) {
        hydrationWaitTimer = window.setTimeout(() => {
          hydrationWaitTimer = null
          applyAfterHydration()
        }, 100)
      }
      return
    }
    if (applyScheduled) return
    applyScheduled = true
    requestAnimationFrame(() => {
      applyScheduled = false
      update()
    })
  }

  window.__JG_REBRAND_OBSERVER?.disconnect()
  const observer = new MutationObserver(applyAfterHydration)
  window.__JG_REBRAND_OBSERVER = observer
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'srcset', 'style'] })
  applyAfterHydration()
})()
