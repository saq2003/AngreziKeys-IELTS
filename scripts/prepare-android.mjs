// Prepare the Capacitor web bundle (www/) from Vite output (dist-web/) + offline dictionary (data/).
import { cp, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const webDist = path.join(root, 'dist-web')
const dataDir = path.join(root, 'data')
const www = path.join(root, 'www')

if (!existsSync(webDist)) {
  throw new Error('dist-web/ not found — run `npm run build:web` first.')
}

await rm(www, { recursive: true, force: true })
await mkdir(www, { recursive: true })
await cp(webDist, www, { recursive: true })
if (existsSync(dataDir)) {
  await cp(dataDir, path.join(www, 'data'), { recursive: true })
}
console.log('www/ prepared from dist-web/ for Capacitor (offline dictionary included)')
