import { MapSection } from '@/blocks/Map/Component'
import { getCookieTable, getNotificationTexts } from '@intecion/ipal-kit'
import { GalleryCarousel } from '@/components/GalleryCarousel'
import { GalleryBlock, type GalleryBlockData, type LibraryBlockProps } from '@intecion/ipal-kit/blocks/rsc'
import { createElement } from 'react'
import type { CookieTableBlock } from '@/payload-types'
import { CookieTableSection } from '@/blocks/Cookies/Component'
import { createBlockRegistry } from '@intecion/ipal-kit/blocks/rsc'
import Image from 'next/image'
import Link from 'next/link'
import { sendForm } from '@/app/(frontend)/actions'
import { formClasses } from '@/components/forms/formClasses'
import * as content from '@/lib/content'
import { getCompany } from '@/lib/globals'

export const blockRegistry = createBlockRegistry(content, {
 components: {
  gallery: async (props: LibraryBlockProps<GalleryBlockData>) => {
   const { lightbox } = await getNotificationTexts({ payload: await content.getCachedPayload(), locale: props.locale })
   return createElement(GalleryCarousel, { previous: lightbox.previous, next: lightbox.next, children: createElement(GalleryBlock, { ...props, items: props.items?.map(item => ({ ...item, caption: null })) }) })
  },
 },
 classNames: {
  hero: { background: 'photo-hero relative isolate flex items-center overflow-hidden', backgroundOverlay: 'photo-hero-overlay absolute inset-0 -z-10' },
  featureGrid: { list: 'service-feature-list grid gap-gap' },
  contact: { aside: 'contact-aside space-y-6' },
  stats: {
   list: 'flex flex-wrap items-start justify-center gap-x-16 gap-y-8',
   item: 'flex min-w-0 flex-col items-center gap-3 text-center',
   label: 'whitespace-nowrap font-medium text-fg-muted',
   value: 'm-0 whitespace-nowrap font-heading text-[clamp(1rem,2.3vw,2.5rem)] leading-tight text-primary',
  },
  gallery: { grid: 'project-carousel', trigger: 'block aspect-[3/2] w-full overflow-hidden rounded-media focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus' },
 },
 extra: { consentMap: MapSection, cookieTable: async (props: CookieTableBlock & { locale: string }) => {
  const [rows, shell] = await Promise.all([getCookieTable({ payload: await content.getCachedPayload(), locale: props.locale }), content.getSiteShell(props.locale)])
  return createElement(CookieTableSection, { ...props, rows, categories: shell.consent.categories })
 } },
 Image, Link, sendForm, formClassNames: formClasses, noSnippet: ['cta'],
 entryCard: (doc) => {
  const { title, shortDesc, media } = doc
  if (typeof title !== 'string') return null
  return { title, text: typeof shortDesc === 'string' ? shortDesc : null, media }
 },
 contactDetails: async (locale) => {
  const company = await getCompany(locale)
  return [
   ...(company.phone ? [{ label: company.phoneLabel ?? '', value: company.phone, href: 'tel:' + company.phone.replace(/[^\d+]/g, '') }] : []),
   ...(company.email ? [{ label: company.emailLabel ?? '', value: company.email, href: 'mailto:' + company.email }] : []),
  ]
 },
})
