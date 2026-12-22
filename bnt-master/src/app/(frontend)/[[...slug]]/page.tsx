import { createPageRoute } from '@intecion/ipal-kit/rsc'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { blockRegistry } from '@/blocks/registry'
import * as content from '@/lib/content'
export const revalidate = 3600
const route = createPageRoute(content, { blocks: blockRegistry, notFound, permanentRedirect, redirect })
export default async function Page(props: Parameters<typeof route.Page>[0]) {
 const params = await props.params
 const isService = params.slug?.[0] === 'uslugi' && params.slug.length > 1
 const isServicesArchive = params.slug?.[0] === 'uslugi' && params.slug.length === 1
 const className = isService ? 'service-detail' : isServicesArchive ? 'service-archive' : !params.slug?.length ? 'home-page' : undefined
 return className ? <div className={className}><route.Page {...props} /></div> : <route.Page {...props} />
}
export const generateMetadata = route.generateMetadata
export const generateStaticParams = route.generateStaticParams
