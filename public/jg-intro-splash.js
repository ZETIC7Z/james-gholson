/* Desktop intro splash (vanilla port of Colin Browning IntroSplash) */
(function () {
  if (window.__JG_SPLASH__) return
  window.__JG_SPLASH__ = true
  var CK = 'jg_splash_completed', AK = 'jg_splash_last_active', TK = 'jg_splash_ttl_ms'
  var root = document.documentElement
  var overlay = null, video = null, active = false, fading = false, ended = false, assetsReady = false
  var fadeTimer = null, lastWrite = 0

  function isDesktop() {
    return window.innerWidth >= 1024 && !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobi/i.test(navigator.userAgent)
  }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v) } catch (e) { return null } }
  function ttl() { var t = Number(ss(TK)); return t > 0 ? t : 1800000 }
  function lock(on) { root.classList.toggle('intro-splash-active', on); root.classList.toggle('intro-splash-lock', on); if (!on) root.classList.remove('intro-splash-ready') }

  function complete() {
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null }
    ss(CK, '1'); ss(AK, String(Date.now()))
    if (video) { try { video.pause() } catch (e) {} }
    active = false; fading = false
    lock(false)
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay)
    overlay = null; video = null
    try { window.dispatchEvent(new Event('resize')) } catch (e) {}
  }

  function fadeOut(mode) {
    if (fading || !active || !overlay) return
    fading = true
    overlay.classList.add(mode === 'click' ? 'is-fading-click' : 'is-fading-end')
    fadeTimer = setTimeout(complete, mode === 'click' ? 3000 : 900)
  }

  function maybeEnd() { if (active && ended && assetsReady && !fading) fadeOut('ended') }

  function preloadImages() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll('img'))
    var ps = imgs.map(function (img) {
      if (img.loading === 'lazy') img.loading = 'eager'
      if (img.complete && img.naturalWidth > 0) return img.decode ? img.decode().catch(function () {}) : Promise.resolve()
      return new Promise(function (res) { img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true }) })
    })
    var winLoad = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (res) { window.addEventListener('load', res, { once: true }) })
    ps.push(winLoad)
    var done = false
    var fb = setTimeout(function () { if (!done) { done = true; assetsReady = true; maybeEnd() } }, 9000)
    Promise.all(ps).then(function () { if (done) return; done = true; clearTimeout(fb); assetsReady = true; maybeEnd() })
  }

  function activate(redirectHome) {
    if (!isDesktop()) { lock(false); return }
    ss(CK, null); ss(AK, String(Date.now()))
    if (redirectHome && location.pathname !== '/') { location.replace('/'); return }
    active = true; fading = false; ended = false; assetsReady = false
    lock(true)
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay)
    overlay = document.createElement('div')
    overlay.className = 'intro-splash-overlay'
    overlay.setAttribute('role', 'presentation')
    video = document.createElement('video')
    video.className = 'intro-splash-video'
    video.muted = true; video.defaultMuted = true; video.autoplay = true; video.playsInline = true
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '')
    video.setAttribute('preload', 'auto'); video.setAttribute('disablepictureinpicture', '')
    video.setAttribute('controlslist', 'nodownload noplaybackrate nofullscreen')
    video.src = '/intro-splash.mp4'
    video.addEventListener('ended', function () { ended = true; maybeEnd() })
    video.addEventListener('error', complete)
    video.addEventListener('playing', function () { root.classList.add('intro-splash-ready') })
    overlay.appendChild(video)
    overlay.addEventListener('click', function () { if (active && !fading) fadeOut('click') })
    overlay.addEventListener('contextmenu', function (e) { e.preventDefault() })
    document.body.appendChild(overlay)
    var p = video.play(); if (p && p.catch) p.catch(function () {})
    // Safety: never trap the visitor if playback stalls
    setTimeout(function () { root.classList.add('intro-splash-ready') }, 1500)
    setTimeout(function () { if (active && !fading && video && video.paused && video.currentTime === 0) complete() }, 8000)
    setTimeout(function () { if (active && !fading) { ended = true; assetsReady = true; maybeEnd() } }, 25000)
    preloadImages()
  }

  function checkExpiry() {
    if (!isDesktop()) { if (active) complete(); return false }
    if (active) return false
    var last = Number(ss(AK) || '0')
    if (last > 0 && Date.now() - last >= ttl()) { activate(true); return true }
    return false
  }
  function activity(immediate) {
    if (checkExpiry() || active || !isDesktop()) return
    var now = Date.now()
    if (immediate || now - lastWrite >= 5000) { lastWrite = now; ss(AK, String(now)) }
  }

  function init() {
    if (!isDesktop()) { lock(false) } else {
      var last = Number(ss(AK) || '0'), expired = last > 0 && Date.now() - last >= ttl()
      if (root.classList.contains('intro-splash-active') || ss(CK) !== '1' || expired) activate(expired)
      else { ss(AK, String(Date.now())); lock(false) }
    }
    var pa = function () { activity(false) }, aa = function () { activity(true) }
    var vis = function () { if (document.visibilityState !== 'hidden') checkExpiry() }
    setInterval(checkExpiry, 2000)
    window.addEventListener('pointerdown', aa, { passive: true })
    window.addEventListener('keydown', aa, { passive: true })
    window.addEventListener('wheel', pa, { passive: true })
    window.addEventListener('mousemove', pa, { passive: true })
    window.addEventListener('scroll', pa, { passive: true })
    window.addEventListener('focus', vis)
    window.addEventListener('pageshow', vis)
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('resize', function () { if (!isDesktop() && active) complete() }, { passive: true })
  }

  if (document.body) init()
  else document.addEventListener('DOMContentLoaded', init, { once: true })
})()
