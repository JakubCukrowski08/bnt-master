'use client'

import { useEffect, useRef, type ReactNode } from 'react'

function advance(root: HTMLDivElement | null, direction: number) {
  const list = root?.querySelector<HTMLElement>('.project-carousel')
  if (!list || list.children.length < 2) return
  const slide = list.firstElementChild?.getBoundingClientRect().width ?? list.clientWidth
  const gap = parseFloat(getComputedStyle(list).columnGap) || 0
  const step = slide + gap
  const index = Math.round(list.scrollLeft / step)
  const target = (index + direction + list.children.length) % list.children.length
  list.scrollTo({ left: target * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

/** Adds scroll controls around the library gallery; its media and lightbox stay intact. */
export function GalleryCarousel({ children, previous, next }: { children: ReactNode; previous: string; next: string }) {
  const root = useRef<HTMLDivElement>(null)
  const lastInteraction = useRef(0)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const element = root.current
      if (!element || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (element.matches(':hover, :focus-within') || document.querySelector('[role="dialog"], dialog[open]')) return
      if (Date.now() - lastInteraction.current < 4000) return
      const box = element.getBoundingClientRect()
      if (box.bottom > 0 && box.top < window.innerHeight) advance(element, 1)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [])
  const move = (direction: number) => {
    lastInteraction.current = Date.now()
    advance(root.current, direction)
  }
  return (
    <div ref={root} className="gallery-frame" onPointerDown={() => { lastInteraction.current = Date.now() }}>
      {children}
      <div className="flex justify-center gap-4 pt-4">
        <button type="button" aria-label={previous} className="border border-border-strong bg-surface px-5 py-3 text-primary hover:bg-hover focus-visible:outline-2 focus-visible:outline-focus" onClick={() => move(-1)}>←</button>
        <button type="button" aria-label={next} className="border border-border-strong bg-surface px-5 py-3 text-primary hover:bg-hover focus-visible:outline-2 focus-visible:outline-focus" onClick={() => move(1)}>→</button>
      </div>
    </div>
  )
}
