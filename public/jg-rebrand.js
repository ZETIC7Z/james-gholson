(() => {
  const content = window.__JG_CONTENT__
  if (!content) return

  const { author, books = [] } = content
  let main = document.querySelector('.framer-Xug43')
  if (!main) return

  const publishedBooks = books.filter((book) => book.image).sort((a, b) => a.sortOrder - b.sortOrder)
  if (!publishedBooks.length) return

  const coverFor = (index) => publishedBooks[index % publishedBooks.length]
  const isAuthorPortrait = (image) => image.closest('#about') && author.portrait && image.src.includes(author.portrait)

  const replaceImage = (image, book) => {
    if (!image || !book) return
    if (image.getAttribute('src') !== book.image) image.setAttribute('src', book.image)
    image.removeAttribute('srcset')
    image.alt = `Cover of ${book.title} by ${author.name}`
    image.dataset.jgBookCover = book.slug
  }

  const updateImageGroups = () => {
    const imageGroups = [
      main.querySelector('[aria-label*="switcher"]'),
      main.querySelector('#books'),
      main.querySelector('#jg-gallery'),
      ...[...main.querySelectorAll('h1, h2, h3')]
        .filter((heading) => /people are saying|reviews|gallery/i.test(heading.textContent || ''))
        .map((heading) => {
          let section = heading
          while (section.parentElement && section.parentElement !== main) section = section.parentElement
          return section
        }),
    ].filter(Boolean)

    imageGroups.forEach((group) => {
      const images = [...group.querySelectorAll('img')].filter((image) => !isAuthorPortrait(image))
      images.forEach((image, index) => replaceImage(image, coverFor(index)))

      const backgrounds = [...group.querySelectorAll('[style]')]
        .filter((element) => getComputedStyle(element).backgroundImage.includes('url(') && !element.querySelector('img'))
      backgrounds.forEach((element, index) => {
        const book = coverFor(index)
        if (element.dataset.jgBookCover === book.slug) return
        element.style.backgroundImage = `url("${book.image.replace(/"/g, '%22')}")`
        element.dataset.jgBookCover = book.slug
        element.setAttribute('aria-label', `Cover of ${book.title} by ${author.name}`)
      })
    })
  }

  const updateCopy = () => {
    const nav = main.querySelector('nav') || document.querySelector('nav')
    nav?.querySelectorAll('a').forEach((link) => {
      const label = (link.textContent || '').replace(/\s+/g, ' ').trim()
      if (/^gallery$/i.test(label)) link.remove()
      if (/^faq$/i.test(label)) link.textContent = 'Questions'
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
    const carouselPanels = [...main.querySelectorAll('#books [data-jg-book-cover]')]
    const activePanel = carouselPanels.sort((a, b) => {
      const rectA = a.getBoundingClientRect()
      const rectB = b.getBoundingClientRect()
      return rectB.width * rectB.height - rectA.width * rectA.height
    })[0]
    const activeBook = publishedBooks.find((book) => book.slug === activePanel?.dataset.jgBookCover) || publishedBooks[0]
    const bookSection = main.querySelector('#books')
    const carouselTitle = bookSection?.querySelector('h3')
    if (carouselTitle && carouselTitle.textContent !== activeBook.title) carouselTitle.textContent = activeBook.title
    const carouselLink = bookSection?.querySelector('a')
    if (carouselLink) carouselLink.setAttribute('aria-label', `Open ${activeBook.title}`)
    const carouselDescription = [...(bookSection?.querySelectorAll('p') || [])]
      .find((paragraph) => !/^Buy Books$/i.test(paragraph.textContent?.trim() || ''))
    const bookCopy = activeBook.subtitle || activeBook.description || ''
    if (carouselDescription && bookCopy && carouselDescription.textContent !== bookCopy) carouselDescription.textContent = bookCopy

    const paragraphs = [...main.querySelectorAll('p')]
    paragraphs.forEach((paragraph) => {
      const text = (paragraph.textContent || '').replace(/\s+/g, ' ').trim()
      if (/Raed My Books|Read My Books/i.test(text) && text !== author.name) paragraph.textContent = author.name
      if (/Journey through|Every story is crafted/i.test(text)) {
        const copy = 'Discover books shaped by American history and a lifetime in music—from Civil War-era Memphis to the clarinet and the concert stage.'
        if (text !== copy) paragraph.textContent = copy
      }
      if (/^Read Books$/i.test(text)) paragraph.textContent = 'Explore the Books'
    })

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
      updateCopy()
      updateImageGroups()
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
      updateCopy()
      updateImageGroups()
    })
  }

  window.__JG_REBRAND_OBSERVER?.disconnect()
  const observer = new MutationObserver(applyAfterHydration)
  window.__JG_REBRAND_OBSERVER = observer
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'srcset', 'style'] })
  applyAfterHydration()
})()
