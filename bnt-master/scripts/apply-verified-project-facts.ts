/** Targeted content corrections from cited sources; dry run unless APPLY=1. */
import { DatabaseSync, backup } from 'node:sqlite'
import { getPayload } from 'payload'
import config from '@payload-config'
import facts from './project-verified-facts.json'
import { rich, heading } from './content-helpers'
const source = process.env.DATABASE_URI
if (!source?.startsWith('file:') || process.env.NODE_ENV === 'production') throw Error('Local SQLite only')
const apply = process.env.APPLY === '1'
const payload = await getPayload({config})
const context = {ipalMigration:true,ipalSkipIndexNow:true,disableRevalidate:true}
try {
 const records = []
 for (const fact of facts) {
  const doc = (await payload.find({collection:'projects',locale:'pl',depth:0,where:{slug:{equals:fact.slug}},limit:1})).docs[0]
  if (!doc?.layout) throw Error('Project missing: '+fact.slug)
  records.push({doc,fact})
  console.log(`${fact.slug}: ${fact.year ?? 'unconfirmed year removed'}; ${fact.sources.length} source(s)`)
 }
 if (apply) {
  const db=new DatabaseSync(source.slice(5)); const target=`/tmp/bnt-before-verified-facts-${Date.now()}.db`
  await backup(db,target);db.close();console.log('Backup:',target)
  for(const {doc,fact} of records) {
   const layout=doc.layout!.map(b=>{
    if(b.blockType==='hero') return {...b,header:{...b.header,intro:fact.summary}}
    if(b.blockType==='richText' && b.header?.heading==='O inwestycji') return {...b,content:rich([fact.description])}
    if(b.blockType==='stats') return {...b,items:fact.stats}
    return b
   })
   if(!layout.some(b=>b.blockType==='richText'&&b.header?.heading==='O inwestycji')) layout.splice(1,0,{blockType:'richText',header:heading('O inwestycji'),content:rich([fact.description])})
   if(!layout.some(b=>b.blockType==='stats')) layout.splice(layout.findIndex(b=>b.blockType==='gallery'),0,{blockType:'stats',variant:'row',items:fact.stats})
   await payload.update({collection:'projects',id:doc.id,locale:'pl',data:{layout,year:fact.year,location:fact.location,shortDesc:fact.summary,fullDesc:fact.description,aiSummary:fact.summary,stats:fact.stats.map(s=>({label:s.heading,value:s.value,isNumber:false}))},context})
  }
  // Remove the remaining editorial reference to a photo folder from Dalia's description.
  const dalia=(await payload.find({collection:'projects',locale:'pl',depth:0,where:{slug:{equals:'osiedle-dalia-etap-2'}},limit:1})).docs[0]
  if(dalia?.layout) {
   const clean=(text:string)=>text.replace(/\s*Rok w nazwie folderu zdjęć[^.]*\./g,'')
   const layout=dalia.layout.map(b=>b.blockType==='richText'&&b.header?.heading==='O inwestycji'?{...b,content:rich([clean(dalia.fullDesc ?? '')])}:b)
   await payload.update({collection:'projects',id:dalia.id,locale:'pl',data:{layout,fullDesc:clean(dalia.fullDesc ?? '')},context})
  }
 }
 console.log(apply?'Saved verified facts.':'Dry run; APPLY=1 to save.')
} finally {await payload.destroy()}
