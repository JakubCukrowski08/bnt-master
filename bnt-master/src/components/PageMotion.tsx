'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Progressive enhancement: content remains visible without JavaScript or motion. */
export function PageMotion() {
  const pathname = usePathname()
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('section-enter')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' })
    const sections = document.querySelectorAll('main [data-ipal-block]:not([data-ipal-block="hero"]):not([data-ipal-block="consentMap"])')
    sections.forEach(section => observer.observe(section))
    const stop = () => { if (preference.matches) observer.disconnect() }
    preference.addEventListener('change', stop)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', stop)
      sections.forEach(section => section.classList.remove('section-enter'))
    }
  }, [pathname])
  return null
}
