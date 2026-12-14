/* Copy, save, drag, and inspect protection (ported from Colin Browning SiteProtection) */
(function () {
  if (window.__JG_PROTECT__) return
  window.__JG_PROTECT__ = true
  function isEditable(t) {
    if (!(t instanceof HTMLElement)) return false
    return t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable
  }
  document.addEventListener('contextmenu', function (e) { if (!isEditable(e.target)) e.preventDefault() })
  document.addEventListener('dragstart', function (e) { if (e.target instanceof HTMLImageElement || !isEditable(e.target)) e.preventDefault() })
  document.addEventListener('copy', function (e) { if (!isEditable(e.target)) e.preventDefault() })
  document.addEventListener('cut', function (e) { if (!isEditable(e.target)) e.preventDefault() })
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey
    if (e.key === 'F12') { e.preventDefault(); return }
    if (mod && e.shiftKey && (k === 'i' || k === 'j' || k === 'c' || k === 'k')) { e.preventDefault(); return }
    if (mod && (k === 'u' || k === 's')) { e.preventDefault(); return }
    if (mod && (k === 'c' || k === 'x') && !isEditable(e.target)) e.preventDefault()
  })
})()
