import react from '@vitejs/plugin-react'
import { cpSync, createReadStream, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import Icons from 'unplugin-icons/vite'
import { defineConfig } from 'vite'
import type { PluginOption } from 'vite'

const DATA_ROOT = path.resolve(__dirname, 'data')
const OUT_DIR = path.resolve(__dirname, 'dist-web')

const serveRootDataPlugin = (): PluginOption => ({
  name: 'serve-root-data',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const urlPath = (req.url ?? '').split('?')[0]
      if (!urlPath.startsWith('/data/')) return next()
      let rel: string
      try {
        rel = decodeURIComponent(urlPath.slice('/data/'.length))
      } catch {
        res.statusCode = 400
        res.end('Bad Request')
        return
      }
      if (rel.includes('\0')) {
        res.statusCode = 400
        res.end('Bad Request')
        return
      }
      const target = path.normalize(path.join(DATA_ROOT, rel))
      let isFile = false
      try {
        isFile = target.startsWith(DATA_ROOT + path.sep) && existsSync(target) && !statSync(target).isDirectory()
      } catch {
        isFile = false
      }
      if (!isFile) {
        res.statusCode = 404
        res.end('Not found')
        return
      }
      res.setHeader('Content-Type', target.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/octet-stream')
      createReadStream(target).pipe(res)
    })
  },
  closeBundle() {
    if (process.env.COPY_DATA === '1' && existsSync(DATA_ROOT)) {
      cpSync(DATA_ROOT, path.join(OUT_DIR, 'data'), { recursive: true })
    }
  },
})

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    serveRootDataPlugin(),
    Icons({
      compiler: 'jsx',
      jsx: 'react',
    }),
  ],
  worker: { format: 'es' },
  build: {
    minify: true,
    outDir: 'dist-web',
    sourcemap: false,
  },
  esbuild: {
    drop: mode === 'development' ? [] : ['console', 'debugger'],
  },
  define: {
    REACT_APP_DEPLOY_ENV: JSON.stringify(process.env.REACT_APP_DEPLOY_ENV ?? ''),
    NEW_DICTIONARIES: JSON.stringify({ count: 0, place: '' }),
    LATEST_COMMIT_HASH: JSON.stringify(process.env.NODE_ENV === 'production' ? '' : 'dev'),
    EXAMPLES: JSON.stringify({ version: '0', without: [] }),
    WORD_NOTES: JSON.stringify({ version: '0', without: [] }),
    WORD_SENSES: JSON.stringify({ version: '0', without: [] }),
    MEANINGS_VERSION: JSON.stringify('0'),
    WORD_LIBRARY_VERSION: JSON.stringify('0'),
    CHAPTER_TEXTS: JSON.stringify({ version: '0', dicts: [] }),
    ARTICLE_WORDS_VERSION: JSON.stringify('0'),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
    },
  },
}))
