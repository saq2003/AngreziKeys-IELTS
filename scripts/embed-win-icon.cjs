// Embed build/icon.ico into the packaged Windows executable even when
// signAndEditExecutable is disabled on non-admin Windows machines (where
// electron-builder's winCodeSign macOS .dylib symlinks fail to extract).
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

function findCachedRcedit() {
  const localAppData = process.env.LOCALAPPDATA
  if (!localAppData) return null
  const cacheDir = path.join(localAppData, 'electron-builder', 'Cache', 'winCodeSign')
  if (!fs.existsSync(cacheDir)) return null
  for (const entry of fs.readdirSync(cacheDir)) {
    const candidate = path.join(cacheDir, entry, 'rcedit-x64.exe')
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

exports.default = async function embedWinIcon(context) {
  if (context.electronPlatformName !== 'win32') return
  const exePath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`)
  const icoPath = path.join(context.packager.projectDir, 'build', 'icon.ico')
  if (!fs.existsSync(exePath) || !fs.existsSync(icoPath)) return
  const rcedit = findCachedRcedit()
  if (!rcedit) return
  execFileSync(rcedit, [exePath, '--set-icon', icoPath], { stdio: 'inherit' })
  console.log(`Embedded AngreziKeys icon into ${exePath}`)
}
