#!/usr/bin/env node
/**
 * Writes `src/content/poster-ratios.json`: every video poster the content
 * names, mapped to its own width / height, read from the WebP header.
 *
 * `LoopVideo` holds a video's box with this ratio, which is what lets the
 * poster wait for the video's own load gate instead of being fetched with the
 * page. A poster missing from the map still works: it loads up front and sizes
 * the box itself, as before. Runs before `dev` and `build`, so a new video
 * needs no extra step.
 */
import { readFileSync, openSync, readSync, closeSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(SITE, 'src/content/poster-ratios.json')

function webpSize(file) {
  const b = Buffer.alloc(30)
  const fd = openSync(file, 'r')
  try { readSync(fd, b, 0, 30, 0) } finally { closeSync(fd) }
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null
  const chunk = b.toString('ascii', 12, 16)
  if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21)
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]
  }
  if (chunk === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
  return null
}

const posters = new Set()
for (const lang of ['en', 'pt-br']) {
  const content = JSON.parse(readFileSync(path.join(SITE, `src/content/${lang}.json`), 'utf8'))
  JSON.stringify(content, (key, value) => {
    if (key === 'poster' && typeof value === 'string' && value.endsWith('.webp')) posters.add(value)
    return value
  })
}

const ratios = {}
const missing = []
for (const poster of [...posters].sort()) {
  try {
    const size = webpSize(path.join(SITE, 'public', poster))
    if (size) ratios[poster] = `${size[0]} / ${size[1]}`
    else missing.push(poster)
  } catch {
    missing.push(poster)
  }
}

const next = JSON.stringify(ratios, null, 2) + '\n'
let prev = ''
try { prev = readFileSync(OUT, 'utf8') } catch {}
if (next !== prev) writeFileSync(OUT, next)
console.log(`poster-ratios: ${Object.keys(ratios).length} posters${missing.length ? `, unreadable: ${missing.join(', ')}` : ''}`)
