'use client'

import { useEffect } from 'react'

export function SiteProtection() {
  useEffect(() => {
    const isEditable = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false
      return (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      )
    }

    const handleContextMenu = (event: MouseEvent) => {
      if (!isEditable(event.target)) event.preventDefault()
    }

    const handleDragStart = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement || !isEditable(event.target)) event.preventDefault()
    }

    const handleCopyOrCut = (event: ClipboardEvent) => {
      if (!isEditable(event.target)) event.preventDefault()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const mod = event.ctrlKey || event.metaKey
      if (event.key === 'F12') { event.preventDefault(); return }
      if (mod && event.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k')) { event.preventDefault(); return }
      if (mod && (key === 'u' || key === 's')) { event.preventDefault(); return }
      if (mod && (key === 'c' || key === 'x') && !isEditable(event.target)) event.preventDefault()
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('dragstart', handleDragStart)
    document.addEventListener('copy', handleCopyOrCut)
    document.addEventListener('cut', handleCopyOrCut)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('dragstart', handleDragStart)
      document.removeEventListener('copy', handleCopyOrCut)
      document.removeEventListener('cut', handleCopyOrCut)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return null
}
