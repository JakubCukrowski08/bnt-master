'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

/** Presentation only; navigation and CMS content stay server-rendered. */
export function CollapsingHeader({ children, menuLabel }: { children: ReactNode; menuLabel: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 96)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => { setHovered(false); setKeyboardOpen(false) }, [pathname])
  const expanded = !scrolled || hovered || keyboardOpen

  return (
    <header className="collapsing-header sticky top-0 z-header" data-scrolled={scrolled} data-expanded={expanded}>
      <div className="header-panel border-b border-border bg-surface-raised/95 backdrop-blur"
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onFocus={event => { if (event.target.matches(':focus-visible')) setKeyboardOpen(true) }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardOpen(false) }}
        onKeyDown={event => { if (event.key === 'Escape') { setHovered(false); setKeyboardOpen(false); event.currentTarget.querySelector<HTMLButtonElement>('.header-reveal')?.focus(); setKeyboardOpen(false) } }}>
        <button className="header-reveal rounded-control px-4 py-2 text-fg focus-visible:outline-2 focus-visible:outline-focus" type="button" aria-controls="header-content" aria-expanded={expanded}
          onClick={() => setKeyboardOpen(value => !value)}>
          <span aria-hidden="true">☰ </span>{menuLabel}
        </button>
        <div className="header-content" id="header-content">{children}</div>
      </div>
    </header>
  )
}
