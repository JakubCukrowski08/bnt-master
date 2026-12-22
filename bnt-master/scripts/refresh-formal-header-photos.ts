import { DatabaseSync, backup } from 'node:sqlite'
import { getPayload } from 'payload'
import config from '@payload-config'
import sources from './header-photo-sources.json'
const payload=await getPayload({config})
const context={ipalMigration:true,ipalSkipIndexNow:true,disableRevalidate:true}
const assignments=[['pages','kontakt','contact-formal'],['services','nadzory-budowlane','supervision-formal'],['services','inwestor-zastepczy','investor-formal'],['services','kierowanie-nadzorowanie-budowy','management-formal']] as const
try{
 const records=[]
 for(const [collection,slug,photo] of assignments){const doc=(await payload.find({collection,locale:'pl',depth:0,where:{slug:{equals:slug}},limit:1})).docs[0];if(!doc?.layout?.some(b=>b.blockType==='hero'))throw Error('Missing hero '+slug);records.push({collection,doc,photo});console.log(collection,slug,'→',photo)}
 if(process.env.APPLY==='1'){
  const uri=process.env.DATABASE_URI;if(!uri?.startsWith('file:')||process.env.NODE_ENV==='production')throw Error('Local database required')
  const db=new DatabaseSync(uri.slice(5));await backup(db,`/tmp/bnt-before-distinct-headers-${Date.now()}.db`);db.close()
  for(const {collection,doc,photo} of records){
   const source=sources.find(s=>'name' in s&&s.name===photo);if(!source||typeof source.alt!=='string')throw Error('Missing source')
   const legacyPath=`/images/headers/${photo}.jpg`
   const existing=(await payload.find({collection:'media',depth:0,where:{legacyPath:{equals:legacyPath}},limit:1})).docs[0]
   const media=existing??await payload.create({collection:'media',locale:'pl',filePath:source.file,data:{legacyPath,alt:source.alt},context})
   const layout=doc.layout!.map(b=>b.blockType==='hero'?{...b,media:media.id}:b)
   await payload.update({collection,id:doc.id,locale:'pl',data:{layout},context})
  }
  console.log('Saved 4 formal header photos. Other content unchanged.')
 }
}finally{await payload.destroy()}
