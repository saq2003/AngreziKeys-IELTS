// Generate build/icon.png (512x512) and build/icon.ico (multi-size PNG-in-ICO)
// from build/icon.svg so Windows .exe, installer, shortcut, and taskbar all show
// the exact AngreziKeys logo.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const svgPath = path.join(root, 'build', 'icon.svg')
const pngPath = path.join(root, 'build', 'icon.png')
const icoPath = path.join(root, 'build', 'icon.ico')

await sharp(svgPath, { density: 300 }).resize(512, 512).png().toFile(pngPath)
console.log('build/icon.png created (512x512)')

// Build a standard Windows Vista-11 ICO container holding PNG frames.
const sizes = [16, 32, 48, 64, 128, 256]
const pngBuffers = await Promise.all(
  sizes.map((size) => sharp(svgPath, { density: 300 }).resize(size, size).png().toBuffer()),
)

const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: ICO
header.writeUInt16LE(sizes.length, 4)

const dirEntries = []
let offset = 6 + sizes.length * 16
for (let i = 0; i < sizes.length; i++) {
  const entry = Buffer.alloc(16)
  const size = sizes[i]
  entry.writeUInt8(size >= 256 ? 0 : size, 0) // 0 means 256px
  entry.writeUInt8(size >= 256 ? 0 : size, 1)
  entry.writeUInt8(0, 2) // color palette
  entry.writeUInt8(0, 3) // reserved
  entry.writeUInt16LE(1, 4) // color planes
  entry.writeUInt16LE(32, 6) // bits per pixel
  entry.writeUInt32LE(pngBuffers[i].length, 8)
  entry.writeUInt32LE(offset, 12)
  dirEntries.push(entry)
  offset += pngBuffers[i].length
}

fs.writeFileSync(icoPath, Buffer.concat([header, ...dirEntries, ...pngBuffers]))
console.log(`build/icon.ico created (${sizes.join(', ')} px)`)
