// AngreziKeys — Author: Tuppers / saq2003. License: GNU GPLv3 (UI based on RealKai42/qwerty-learner).
const { app, BrowserWindow, protocol, net, shell } = require('electron')
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')
const { setupSilentAutoUpdate } = require('./updater')

// Serve bundled Vite output (dist-web/) and data/ over app:// so fetch() and
// IndexedDB work cleanly without CORS issues.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
])

const APP_ROOT = path.join(__dirname, '..')
const WEB_ROOT = path.join(APP_ROOT, 'dist-web')
const DATA_ROOT = path.join(APP_ROOT, 'data')

function resolveSafe(rootDir, relPath) {
  const target = path.normalize(path.join(rootDir, relPath))
  if (!target.startsWith(rootDir + path.sep) && target !== rootDir) return null
  return target
}

function isReadableFile(filePath) {
  try {
    return fs.existsSync(filePath) && !fs.statSync(filePath).isDirectory()
  } catch {
    return false
  }
}

function registerAppProtocol() {
  protocol.handle('app', (request) => {
    const url = new URL(request.url)
    let rel
    try {
      rel = decodeURIComponent(url.pathname)
    } catch {
      return new Response('Bad Request', { status: 400 })
    }
    if (rel.includes('\0')) {
      return new Response('Bad Request', { status: 400 })
    }
    if (rel === '/' || rel === '') rel = '/index.html'

    // Lazy dictionary & course JSON files stay in APP_ROOT/data (no duplication into dist-web/).
    if (rel.startsWith('/data/')) {
      const dataTarget = resolveSafe(DATA_ROOT, rel.slice('/data/'.length))
      if (!dataTarget || !isReadableFile(dataTarget)) {
        return new Response('Not found', { status: 404 })
      }
      return net.fetch(pathToFileURL(dataTarget).toString())
    }

    const webTarget = resolveSafe(WEB_ROOT, rel)
    if (!webTarget) {
      return new Response('Forbidden', { status: 403 })
    }
    if (isReadableFile(webTarget)) {
      return net.fetch(pathToFileURL(webTarget).toString())
    }

    // SPA fallback for client routes.
    const indexTarget = path.join(WEB_ROOT, 'index.html')
    if (!path.extname(rel) && isReadableFile(indexTarget)) {
      return net.fetch(pathToFileURL(indexTarget).toString())
    }
    return new Response('Not found', { status: 404 })
  })
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 600,
    title: 'AngreziKeys — English First, Then IELTS',
    icon: path.join(APP_ROOT, 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    backgroundColor: '#191919',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false,
    },
  })
  win.once('ready-to-show', () => win.show())
  win.loadURL('app://angrezikeys/index.html')
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('app://angrezikeys/')) return
    event.preventDefault()
    if (url.startsWith('https://')) shell.openExternal(url)
  })
}

app.whenReady().then(() => {
  registerAppProtocol()
  createWindow()
  setupSilentAutoUpdate(app)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
