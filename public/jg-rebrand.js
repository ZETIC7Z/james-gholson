(() => {
  const content = window.__JG_CONTENT__
  if (!content) return

  const { author, books = [], reviews = [], posts = [] } = content
  const amazonAuthorUrl = 'https://www.amazon.com/stores/James-Gholson-Jr/author/B0047W3QCG?ref=ap_rdr&shoppingPortalEnabled=true'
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
  let headerSlideshowStarted = false
  let shelfBookOffset = 0
  let swipeStart = null
  let touchSwipeStart = null
  let suppressSwipeClick = false
  let previousMobileBreakpoint = window.matchMedia('(max-width: 767px)').matches
  let refreshHeaderPreload = () => {}

  const coverFor = (index) => publishedBooks[(index + publishedBooks.length) % publishedBooks.length]
  const galleryFor = (index) => authorImages[(index + authorImages.length) % authorImages.length]
  const slideshowImageFor = (book) => window.matchMedia('(max-width: 767px)').matches
    ? book.image
    : book.landscapeImage || book.image
  const setCoverBackground = (element, book) => {
    if (!element || !book) return
    const image = book.image
    const nextImage = `url("${image.replace(/"/g, '%22')}")`
    const changed = element.style.backgroundImage !== nextImage
    if (changed) element.style.backgroundImage = nextImage
    element.style.backgroundSize = 'contain'
    element.style.backgroundRepeat = 'no-repeat'
    element.style.backgroundPosition = 'center'
    element.dataset.jgBookCover = book.slug
    element.setAttribute('aria-label', `Cover of ${book.title} by ${author.name}`)
    if (changed && typeof element.animate === 'function') {
      element.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
    }
  }

  const updateHeaderSlideshow = () => {
    const switcher = main.querySelector('[aria-label*="switcher" i]')
    const image = switcher?.querySelector('img')
    if (!switcher || !image) return

    const book = coverFor(headerBookIndex)
    const slideshowImage = slideshowImageFor(book)
    const slideshowBackground = `url("${slideshowImage.replace(/"/g, '%22')}")`
    switcher.classList.add('jg-controlled-switcher')
    if (switcher.style.getPropertyValue('--jg-slide-image') !== slideshowBackground) {
      switcher.style.setProperty('--jg-slide-image', slideshowBackground)
    }
    if ((image.getAttribute('src') || '') !== slideshowImage) image.setAttribute('src', slideshowImage)
    image.removeAttribute('srcset')
    image.alt = `Cover of ${book.title} by ${author.name}`
    image.style.width = '100%'
    image.style.height = '100%'
    image.style.objectFit = 'cover'
    image.style.objectPosition = 'center'
    image.loading = 'eager'
    image.fetchPriority = 'high'
    image.decoding = 'async'
    image.dataset.jgBookCover = book.slug
    image.dataset.jgAppliedSrc = slideshowImage

    if (headerSlideshowStarted) return
    headerSlideshowStarted = true

    const getCurrentSwitcher = () => main.querySelector('[aria-label*="switcher" i]')
    const setCurrentSlide = (nextSlide) => {
      const activeSwitcher = getCurrentSwitcher()
      if (!activeSwitcher) return false
      const activeImage = activeSwitcher.querySelector('img')
      const src = slideshowImageFor(nextSlide.book)
      const background = `url("${src.replace(/"/g, '%22')}")`
      activeSwitcher.style.setProperty('--jg-slide-image', background)
      if (activeImage) {
        activeImage.alt = `Cover of ${nextSlide.book.title} by ${author.name}`
        activeImage.dataset.jgBookCover = nextSlide.book.slug
        activeImage.dataset.jgAppliedSrc = src
        if ((activeImage.getAttribute('src') || '') !== src) activeImage.setAttribute('src', src)
      }
      activeSwitcher.classList.remove('jg-slide-dark')
      return true
    }
    const preloadBook = (index) => {
      const book = coverFor(index)
      const src = slideshowImageFor(book)
      const preload = new Image()
      preload.decoding = 'async'
      preload.src = src
      return { index, book, src, preload }
    }

    let preparedSlide = preloadBook((headerBookIndex + 1) % publishedBooks.length)
    refreshHeaderPreload = () => {
      preparedSlide = preloadBook((headerBookIndex + 1) % publishedBooks.length)
    }
    const slideInterval = 3000
    const fadeDuration = 420
    const scheduleNextSlide = (wait = slideInterval) => {
      window.setTimeout(async () => {
        const nextSlide = preparedSlide
        try {
          await nextSlide.preload.decode()
        } catch {
          // Keep the rotation moving when a browser cannot decode a preload.
        }
        const activeSwitcher = getCurrentSwitcher()
        if (!activeSwitcher) {
          scheduleNextSlide(100)
          return
        }
        activeSwitcher.classList.add('jg-slide-dark')
        window.setTimeout(() => {
          headerBookIndex = nextSlide.index
          if (!setCurrentSlide(nextSlide)) {
            scheduleNextSlide(100)
            return
          }
          preparedSlide = preloadBook((headerBookIndex + 1) % publishedBooks.length)
          window.setTimeout(() => scheduleNextSlide(slideInterval), fadeDuration)
        }, fadeDuration)
      }, wait)
    }
    scheduleNextSlide(slideInterval)
  }

  const browseBySwipe = (deltaX, deltaY) => {
    const horizontalSwipe = Math.abs(deltaX) >= 36 && Math.abs(deltaX) >= Math.abs(deltaY) * 1.2
    if (!horizontalSwipe) return false
    const moveForward = deltaX < 0
    shelfBookOffset = (shelfBookOffset + (moveForward ? 1 : -1) + publishedBooks.length) % publishedBooks.length
    suppressSwipeClick = true
    window.setTimeout(() => { suppressSwipeClick = false }, 350)
    update()
    return true
  }

  const updateBookshelf = () => {
    const section = main.querySelector('#books')
    if (!section) return
    const panels = [...section.querySelectorAll('[style]')].filter((element) =>
      getComputedStyle(element).backgroundImage.includes('url(') && !element.querySelector('img'),
    )
    panels.forEach((panel, index) => {
      setCoverBackground(panel, coverFor(shelfBookOffset + index))
      panel.style.backgroundSize = 'contain'
    })

    const statusHost = section.querySelector('h3')?.parentElement || section
    let status = section.querySelector('.jg-shelf-status')
    if (!status) {
      status = document.createElement('span')
      status.className = 'jg-shelf-status'
      status.setAttribute('aria-live', 'polite')
    }
    if (status.parentElement !== statusHost) statusHost.append(status)
    status.textContent = `Book ${shelfBookOffset + 1} of ${publishedBooks.length}`

    if (section.dataset.jgSwipeReady) return
    section.dataset.jgSwipeReady = 'true'
    section.tabIndex = 0
    section.setAttribute('aria-label', `Bookshelf with ${publishedBooks.length} books. Swipe horizontally to browse; swipe vertically to scroll the page. Drag with a mouse or use the left and right arrow keys to browse books.`)
    section.addEventListener('click', (event) => {
      if (suppressSwipeClick) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      if (!(event.target instanceof Element)) return
      const openLink = event.target.closest('a[aria-label^="Open "]')
      const bookLink = openLink || section.querySelector('a[aria-label^="Open "]')
      const bookRect = bookLink?.getBoundingClientRect()
      const insideBookCard = Boolean(bookRect && event.clientX >= bookRect.left && event.clientX <= bookRect.right && event.clientY >= bookRect.top && event.clientY <= bookRect.bottom)
      if (!openLink && (!insideBookCard || event.target.closest('button, a'))) return
      const book = publishedBooks.find((item) => item.slug === bookLink?.dataset.jgBookSlug)
      if (!book) return
      event.preventDefault()
      event.stopPropagation()
      window.location.assign(`/${book.slug}`)
    }, true)
    section.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      shelfBookOffset = (shelfBookOffset + (event.key === 'ArrowRight' ? 1 : -1) + publishedBooks.length) % publishedBooks.length
      update()
    })
    window.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch' || !(event.target instanceof Element) || !event.target.closest('.framer-pwz27x-container')) return
      swipeStart = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY }
    }, true)
    window.addEventListener('pointermove', (event) => {
      if (!swipeStart || event.pointerType === 'touch') return
      swipeStart.lastX = event.clientX
      swipeStart.lastY = event.clientY
    }, true)
    window.addEventListener('pointerup', (event) => {
      if (!swipeStart) return
      const start = swipeStart
      const deltaX = event.clientX - start.x
      const deltaY = event.clientY - start.y
      swipeStart = null
      browseBySwipe(deltaX, deltaY)
    }, true)
    window.addEventListener('pointercancel', () => {
      if (!swipeStart) return
      const start = swipeStart
      swipeStart = null
      browseBySwipe(start.lastX - start.x, start.lastY - start.y)
    }, true)
    section.addEventListener('touchstart', (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('.framer-pwz27x-container') || event.touches.length !== 1) {
        touchSwipeStart = null
        return
      }
      const touch = event.touches[0]
      if (touch) touchSwipeStart = { x: touch.clientX, y: touch.clientY, identifier: touch.identifier }
    }, { passive: true, capture: true })
    section.addEventListener('touchend', (event) => {
      if (!touchSwipeStart) return
      const touch = [...event.changedTouches].find((item) => item.identifier === touchSwipeStart.identifier)
      const start = touchSwipeStart
      touchSwipeStart = null
      if (touch) browseBySwipe(touch.clientX - start.x, touch.clientY - start.y)
    }, { passive: true, capture: true })
    section.addEventListener('touchcancel', () => {
      touchSwipeStart = null
    }, { passive: true, capture: true })
  }

  const updateAuthorImages = () => {
    const portrait = main.querySelector('#about img')
    if (portrait) {
      const portraitSource = author.portrait || '/images/author/james-gholson.jpg'
      if (portrait.getAttribute('src') !== portraitSource) portrait.setAttribute('src', portraitSource)
      portrait.removeAttribute('srcset')
      portrait.alt = `Portrait of ${author.name}`
      portrait.classList.remove('jg-author-image-ready')
      const revealPortrait = () => {
        if (portrait.complete && portrait.naturalWidth > 0) portrait.classList.add('jg-author-image-ready')
      }
      if (portrait.complete) revealPortrait()
      else portrait.addEventListener('load', revealPortrait, { once: true })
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
        image.loading = 'lazy'
        image.decoding = 'async'
        image.style.width = '250px'
        image.style.height = '333.333px'
        image.style.objectFit = 'contain'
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
    retailer.href = type === 'book' ? amazonAuthorUrl : author.amazonStore || amazonAuthorUrl
    retailer.target = '_blank'
    retailer.rel = 'noreferrer'
    retailer.textContent = type === 'book' ? 'Browse James Gholson Jr.’s Amazon books ↗' : 'Browse James Gholson Jr.’s books ↗'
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
        event.stopPropagation()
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
      carouselLink.setAttribute('data-jg-book-slug', activeBook.slug)
      carouselLink.setAttribute('href', `/${activeBook.slug}`)
      carouselLink.removeAttribute('target')
      carouselLink.removeAttribute('rel')
    }
    const carouselDescription = [...(bookSection?.querySelectorAll('p') || [])]
      .find((paragraph) => !/^Buy Books$/i.test(paragraph.textContent?.trim() || ''))
    const bookCopy = activeBook.subtitle || activeBook.description || ''
    if (carouselDescription && bookCopy && carouselDescription.textContent !== bookCopy) carouselDescription.textContent = bookCopy

    bookSection?.querySelectorAll('a').forEach((link) => {
      if (/buy books/i.test(link.textContent || '')) {
        link.href = amazonAuthorUrl
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
      }
    })
    main.querySelectorAll('p').forEach((label) => {
      if (!/^Buy Books$/i.test(label.textContent?.trim() || '')) return
      const control = label.closest('[data-framer-name="Secondary"]')
      if (!control || control.dataset.amazonAuthorReady) return
      control.dataset.amazonAuthorReady = 'true'
      control.setAttribute('role', 'link')
      control.setAttribute('tabindex', '0')
      control.setAttribute('aria-label', 'Browse James Gholson Jr.’s books on Amazon, opens in a new tab')
      const openAmazon = (event) => {
        event.preventDefault()
        event.stopPropagation()
        window.open(amazonAuthorUrl, '_blank', 'noopener,noreferrer')
      }
      control.addEventListener('click', openAmazon)
      control.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        openAmazon(event)
      })
    })

    const bio = typeof author.bio === 'string'
      ? author.bio.replace(/\*([^*]+)\*/g, '$1').replace(/\s+/g, ' ').trim()
      : ''
    const aboutParagraphs = [...(main.querySelector('#about')?.querySelectorAll('p') || [])]
    if (bio && aboutParagraphs[0] && aboutParagraphs[0].textContent?.trim() !== bio) aboutParagraphs[0].textContent = bio
    aboutParagraphs.slice(1).forEach((paragraph) => paragraph.remove())

    const fieldLabels = new Map([
      ['Alex', 'First name'],
      ['Morgan', 'Last name'],
      ['alex@company.com', 'Email address'],
      ['Acme Inc.', 'Affiliation (optional)'],
    ])
    main.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((field) => {
      const label = fieldLabels.get(field.getAttribute('placeholder') || '')
      if (!label) return
      field.setAttribute('placeholder', label)
      field.setAttribute('aria-label', label)
    })

    const footer = document.querySelector('footer')
    const verifiedEmail = author.email ? `mailto:${author.email}`.toLowerCase() : ''
    footer?.querySelectorAll('a').forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase()
      if ((href.startsWith('mailto:') && href !== verifiedEmail) || href.startsWith('tel:')) link.remove()
    })
    if (footer && !footer.querySelector('[data-jg-experience-link]')) {
      const experienceLink = document.createElement('a')
      experienceLink.href = '/experience'
      experienceLink.className = 'jg-experience-link'
      experienceLink.dataset.jgExperienceLink = 'true'
      experienceLink.textContent = 'Explore the 3D bookshelf ↗'
      footer.append(experienceLink)
    }

    main.querySelectorAll('h2, h3, p, a, span').forEach((element) => {
      if (element.children.length === 0 && /Sophia Monroe/i.test(element.textContent || '')) {
        element.textContent = (element.textContent || '').replace(/Sophia Monroe/gi, author.name)
      }
    })
  }

  let scheduled = false
  const update = () => {
    if (!main || scheduled) return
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

  window.addEventListener('resize', () => {
    const isMobile = window.matchMedia('(max-width: 767px)').matches
    if (isMobile !== previousMobileBreakpoint) {
      previousMobileBreakpoint = isMobile
      refreshHeaderPreload()
    }
    update()
  }, { passive: true })

  let applyScheduled = false
  let hydrationWaitTimer = null
  let hydrationComplete = false
  const applyAfterHydration = () => {
    main = document.querySelector('.framer-Xug43')
    if (!main) return
    if (!hydrationComplete) {
      const framerNodes = [main, ...main.querySelectorAll('*')]
        .filter((element) => String(element.className).includes('framer-'))
      hydrationComplete = framerNodes.length > 0 && framerNodes.every((element) =>
        Object.keys(element).some((key) => key.startsWith('__reactFiber$'))
      )
      if (!hydrationComplete) {
        if (hydrationWaitTimer === null) {
          hydrationWaitTimer = window.setTimeout(() => {
            hydrationWaitTimer = null
            applyAfterHydration()
          }, 100)
        }
        return
      }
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
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] })
  applyAfterHydration()
})()
