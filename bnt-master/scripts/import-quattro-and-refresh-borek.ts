/** Targeted local content update. Dry run by default; APPLY=1 writes after a SQLite backup. */
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { DatabaseSync, backup } from 'node:sqlite'
import { getPayload } from 'payload'
import config from '@payload-config'
import { heading } from './content-helpers'

const source = process.env.DATABASE_URI
if (!source?.startsWith('file:') || process.env.NODE_ENV === 'production') throw Error('Local SQLite only')
const apply = process.env.APPLY === '1'
const folder = 'public/images/quattro_forum_2003'
const files = (await readdir(folder)).filter(name => /\.(webp|png|jpe?g)$/i.test(name)).sort((a,b) => a.localeCompare(b, 'en', { numeric: true }))
if (!files.length) throw Error('Quattro Forum photos missing')
const borekFile = 'public/images/centrum_handlowe_borek_2013/centrum_handlowe_borek_2013_1.webp'
await readFile(borekFile)
const payload = await getPayload({ config })
const context = { ipalMigration: true, ipalSkipIndexNow: true, disableRevalidate: true }
try {
 const borek = (await payload.find({ collection: 'projects', locale: 'pl', depth: 0, where: { title: { equals: 'Centrum Handlowe Borek' } }, limit: 1 })).docs[0]
 if (!borek?.layout) throw Error('Borek project missing')
 const quattro = (await payload.find({ collection: 'projects', locale: 'pl', depth: 0, where: { slug: { equals: 'quattro-forum' } }, limit: 1 })).docs[0]
 console.log(`${quattro ? 'Retain existing' : 'Create'} Quattro Forum; ${files.length} photos. Refresh Borek first image.`)
 if (!apply) { console.log('Dry run. Set APPLY=1 to write.'); process.exitCode = 0 }
 else {
  const database = new DatabaseSync(source.slice(5))
  const backupPath = `/tmp/bnt-before-quattro-${Date.now()}.db`
  await backup(database, backupPath); database.close()
  console.log('Backup:', backupPath)
  async function upload(filePath: string, alt: string) {
   const hash = createHash('sha256').update(await readFile(filePath)).digest('hex').slice(0,16)
   const legacyPath = '/' + filePath.replace(/^public\//, '') + '#' + hash
   const existing = (await payload.find({ collection:'media', locale:'pl', where:{legacyPath:{equals:legacyPath}}, limit:1 })).docs[0]
   if (existing) return existing.id
   return (await payload.create({ collection:'media', locale:'pl', filePath, data:{alt, legacyPath}, context })).id
  }
  if (!quattro) {
   const photos = []
   for (const file of files) photos.push(await upload(path.join(folder,file), 'Quattro Forum'))
   const last = (await payload.find({ collection:'projects', sort:'-sortOrder', limit:1, depth:0 })).docs[0]
   await payload.create({ collection:'projects', locale:'pl', context, data:{ title:'Quattro Forum', slug:'quattro-forum', sortOrder:(last?.sortOrder ?? 0)+1, media:photos[0], layout:[{blockType:'hero', variant:'split',header:heading('Quattro Forum'),media:photos[0],settings:{background:'inverted'}},{blockType:'gallery',variant:'grid',columns:'three',items:photos.map(media=>({media}))}] } })
  }
  const replacement = await upload(borekFile, 'Centrum Handlowe Borek')
  const original = (await payload.find({collection:'media',where:{legacyPath:{equals:'/images/centrum_handlowe_borek_2013/centrum_handlowe_borek_2013_1.webp'}},limit:1,depth:0})).docs[0]
  if (!original) throw Error('Original Borek media missing')
  const layout = borek.layout.map(block => {
   if (block.blockType === 'hero' && (block.media === original.id || block.media === borek.media)) return {...block,media:replacement}
   if (block.blockType === 'gallery') return {...block,items:block.items?.map(item=>item.media === original.id ? {...item,media:replacement} : item)}
   return block
  })
  await payload.update({collection:'projects',id:borek.id,locale:'pl',data:{media:replacement,layout},context})
  console.log('Saved Quattro Forum and updated Borek. Original media retained.')
 }
} finally { await payload.destroy() }
