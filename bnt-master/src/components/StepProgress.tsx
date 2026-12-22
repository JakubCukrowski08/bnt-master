'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Fill each library step marker as it moves through the lower half of the viewport. */
export function StepProgress() {
  const pathname = usePathname()
  useEffect(() => {
    const markers = document.querySelectorAll<HTMLElement>('.home-page [data-ipal-block="steps"] ol > li > span[aria-hidden]')
    if (!markers.length) return
    let frame = 0
    const update = () => {
      frame = 0
      const start = window.innerHeight * .95
      const end = window.innerHeight * .85
      const first = markers[0].getBoundingClientRect()
      const last = markers[markers.length - 1].getBoundingClientRect()
      const firstCenter = first.top + first.height / 2
      const lastCenter = last.top + last.height / 2
      const distance = Math.max(1, lastCenter - firstCenter + start - end)
      const filledMarkers = (start - firstCenter) / distance * markers.length
      markers.forEach((marker, index) => {
        const progress = Math.max(0, Math.min(1, filledMarkers - index))
        marker.style.setProperty('--step-fill', `${progress * 100}%`)
        marker.style.setProperty('--step-ink', progress > .55 ? 'var(--ipal-primary-text)' : 'var(--ipal-primary)')
      })
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      markers.forEach(marker => { marker.style.removeProperty('--step-fill'); marker.style.removeProperty('--step-ink') })
    }
  }, [pathname])
  return null
}
