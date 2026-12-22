import { DatabaseSync, backup } from 'node:sqlite'
import { getPayload } from 'payload'
import config from '@payload-config'
const payload = await getPayload({config})
const context = {ipalMigration:true,ipalSkipIndexNow:true,disableRevalidate:true}
const apply=process.env.APPLY==='1'
try {
 const pages=(await payload.find({collection:'pages',locale:'pl',depth:0,limit:100})).docs.filter(p=>['start','uslugi','realizacje','kontakt'].includes(p.slug??''))
 const services=(await payload.find({collection:'services',locale:'pl',depth:0,limit:100})).docs
 console.log('Pages:',pages.map(p=>p.slug),'Services:',services.map(p=>p.slug),'Projects: unchanged')
 if(!apply) process.exitCode=0
 else {
  const uri=process.env.DATABASE_URI
  if(!uri?.startsWith('file:')||process.env.NODE_ENV==='production') throw Error('Local database required')
  const db=new DatabaseSync(uri.slice(5));await backup(db,`/tmp/bnt-before-header-photos-${Date.now()}.db`);db.close()
  const ids:Record<string,number>={}
  for(const name of ['architecture','construction']) {
   const legacyPath=`/images/headers/${name}.jpg`
   const existing=(await payload.find({collection:'media',depth:0,where:{legacyPath:{equals:legacyPath}},limit:1})).docs[0]
   const media=existing??await payload.create({collection:'media',locale:'pl',filePath:`public${legacyPath}`,data:{legacyPath,alt:name==='architecture'?'Nowoczesna architektura — detal elewacji':'Plac budowy z żurawiami i konstrukcją budynku'},context})
   ids[name]=media.id
  }
  for(const doc of pages) {
   const name=doc.slug==='uslugi'?'construction':'architecture'
   const layout=doc.layout?.map(b=>b.blockType==='hero'?{...b,variant:'background' as const,media:doc.slug==='start'&&b.media?b.media:ids[name]}:b)
   await payload.update({collection:'pages',id:doc.id,locale:'pl',data:{layout},context})
  }
  for(const doc of services) {
   const name=doc.slug==='inwestor-zastepczy'?'architecture':'construction'
   const layout=doc.layout?.map(b=>b.blockType==='hero'?{...b,variant:'background' as const,media:ids[name]}:b)
   await payload.update({collection:'services',id:doc.id,locale:'pl',data:{layout},context})
  }
  console.log('Updated 9 headers; individual projects untouched.')
 }
}finally{await payload.destroy()}
