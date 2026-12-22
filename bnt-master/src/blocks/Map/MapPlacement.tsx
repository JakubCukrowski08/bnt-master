'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Move the existing CMS map beside the preceding contact form without duplicating its data. */
export function MapPlacement({ children }: { children: ReactNode }) {
  const marker = useRef<HTMLDivElement>(null)
  const [target, setTarget] = useState<Element | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let preceding = marker.current?.previousElementSibling
    while (preceding) {
      if (preceding.matches('[data-ipal-block="contact"]')) {
        setTarget(preceding.querySelector('.contact-aside'))
        break
      }
      preceding = preceding.previousElementSibling
    }
    setReady(true)
  }, [])
  return <><div ref={marker} hidden />{target ? createPortal(<div className="contact-inline-map">{children}</div>, target) : ready ? children : null}</>
}
