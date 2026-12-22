import { Container } from '@intecion/ipal-kit/blocks/rsc'
import { NoSnippet } from '@intecion/ipal-kit/rsc'
import Link from 'next/link'

import type { Company, Footer as FooterData } from '@/payload-types'

import { getSettings, getSystemLinks, resolveNav } from '@/lib/content'

type Props = { company: Company; footer: FooterData; locale: string }

/** Footer: link columns, company data, legal links from System pages. Inside NoSnippet (seo.md). */
export async function Footer({ company, footer, locale }: Props) {
  const [columns, legal, settings] = await Promise.all([
    Promise.all((footer.columns ?? []).map(async (c) => ({ heading: c.heading, id: c.id, items: await resolveNav(c.items, locale) }))),
    getSystemLinks(locale),
    getSettings(locale),
  ])
  const informationColumn = columns.find(column => column.items.some(item => item.href === 'https://netscale.pl'))
  const contactColumns = columns.filter(column => column.items.some(item => /^(mailto:|tel:)/.test(item.href)))
  const navigationColumns = columns.filter(column => !contactColumns.includes(column) && column !== informationColumn)
  const address = [company.address?.street, [company.address?.postalCode, company.address?.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  return (
    <footer className="architecture-footer border-t border-border bg-surface-muted text-fg" data-surface="muted">
      <NoSnippet>
        <Container className="grid gap-10 py-section-sm text-base sm:grid-cols-2 xl:grid-cols-[1.2fr_0.8fr_1fr_1.25fr]">
          <div className="grid content-start gap-2">
            <p className="font-heading text-h4 text-fg-strong">{company.name}</p>
            {settings?.siteDescription ? <p className="max-w-sm text-base leading-relaxed text-fg-muted">{settings.siteDescription}</p> : null}
            {address ? <p className="text-fg-muted">{address}</p> : null}
            {company.taxId ? <p className="text-sm text-fg-muted">{[company.taxIdLabel, company.taxId].filter(Boolean).join(' ')}</p> : null}
          </div>
          {navigationColumns.map(column => <FooterColumn column={column} key={column.id} />)}
          <nav aria-label={informationColumn?.heading ?? undefined} className="grid content-start gap-4">
            {informationColumn?.heading ? <p className="font-heading text-lg font-semibold text-fg-strong">{informationColumn.heading}</p> : null}
          <ul className="grid content-start gap-3">
            {informationColumn?.items.map(item => <li key={item.href}><Link className="hover:text-link-hover" href={item.href} {...item.targetProps}>{item.label}</Link></li>)}
            {legal.map((link) => (
              <li key={link.href}>
                <Link className="hover:text-link-hover" href={link.href}>{link.label}</Link>
              </li>
            ))}
            {(company.socials ?? []).map((s) => (
              <li key={s.url}>
                <a className="hover:text-link-hover" href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a>
              </li>
            ))}
          </ul>
          </nav>
          {contactColumns.map(column => <FooterColumn column={column} key={column.id} />)}
        </Container>
        <Container className="border-t border-border py-6 text-base text-fg-muted">
          <p>© {new Date().getFullYear()} {company.legalName ?? company.name}. {footer.note}</p>
        </Container>
      </NoSnippet>
    </footer>
  )
}

function FooterColumn({ column }: { column: { heading?: string | null; items: Awaited<ReturnType<typeof resolveNav>> } }) {
 return <nav aria-label={column.heading ?? undefined} className="grid min-w-0 content-start gap-4">
  {column.heading ? <p className="font-heading text-lg font-semibold text-fg-strong">{column.heading}</p> : null}
  <ul className="grid gap-3">
   {column.items.map(item => <li key={item.href}><Link className="break-words text-fg-muted hover:text-link-hover" href={item.href} {...item.targetProps}>{item.label}</Link></li>)}
  </ul>
 </nav>
}
