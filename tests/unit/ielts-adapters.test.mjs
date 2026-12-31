import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const CHINESE_RE = /[\u4e00-\u9fff]/

function flattenKeys(obj, prefix = '') {
  const out = []
  for (const [key, val] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key
    if (val && typeof val === 'object' && !Array.isArray(val)) out.push(...flattenKeys(val, next))
    else out.push(next)
  }
  return out.sort()
}

const adapter = await import(pathToImport(path.join(root, 'src/resources/ieltsDictionary.ts')))
function pathToImport(filePath) {
  return new URL(`file:///${filePath.replace(/\\/g, '/')}`).href
}

// 1. Manifest normalization
assert.deepEqual(
  adapter.normaliseManifest({ total: 5, parts: [{ file: 'a.json', count: 2 }, 'data/b.json'] }),
  { files: ['data/a.json', 'data/b.json'], total: 5 },
)
assert.equal(adapter.normaliseManifest(null), null)
assert.equal(adapter.normaliseManifest({ parts: [] }), null)
assert.equal(adapter.normaliseManifest({ parts: [{ name: 'Part 1' }] }), null)

// 2. Real manifest builds 362 lazy dictionaries with zero Chinese
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/dictionary-manifest.json'), 'utf8'))
const dicts = adapter.buildIeltsDictionaries(manifest)
assert.equal(dicts.length, 362)
assert.equal(dicts[0].id, 'angrezikeys-ielts-part1')
assert.equal(dicts[0].url, './data/angrezikeys-ielts-part1.json')
assert.equal(dicts[0].language, 'en')
assert.equal(dicts[0].languageCategory, 'en')
assert.ok(!CHINESE_RE.test(JSON.stringify(dicts)), 'no Chinese in built IELTS dictionary metadata')
assert.ok(dicts[0].tags.includes('Parts 1–50'))
assert.ok(dicts[361].tags.includes('Parts 351–362'))

// 3. Lazy fetch rejects cleanly on 404 or network failure
await assert.rejects(
  () => adapter.fetchDictionaryPart('./data/missing.json', async () => ({ ok: false, status: 404 })),
  /404/,
)
await assert.rejects(
  () =>
    adapter.fetchDictionaryPart('./data/boom.json', async () => {
      throw new Error('offline')
    }),
  /offline/,
)

// 4. Rich word formatting works for both AngreziKeys IELTS words and minimal custom dict words
const part1 = JSON.parse(fs.readFileSync(path.join(root, 'data/angrezikeys-ielts-part1.json'), 'utf8'))
const rich = adapter.getWordDisplayLines(part1[0])
assert.equal(rich.hindi, part1[0].hindi.devanagari)
assert.equal(rich.hinglish, part1[0].hindi.hinglish)
assert.equal(rich.english, part1[0].english)
assert.equal(rich.pos, part1[0].pos)
assert.equal(rich.example, part1[0].example)

const minimal = adapter.getWordDisplayLines({ name: 'test', trans: ['trial'], usphone: '', ukphone: '' })
assert.equal(minimal.hindi, '')
assert.equal(minimal.hinglish, '')
assert.equal(minimal.english, '')
assert.equal(minimal.example, '')

// 5. Locale parity and zero Chinese across shipped locales and dictionary registry
const enPath = path.join(root, 'src/locales/en/translation.json')
const hiPath = path.join(root, 'src/locales/hi-Latn/translation.json')
assert.ok(fs.existsSync(hiPath), 'hi-Latn locale file must exist')
const en = JSON.parse(fs.readFileSync(enPath, 'utf8'))
const hi = JSON.parse(fs.readFileSync(hiPath, 'utf8'))
assert.deepEqual(flattenKeys(hi), flattenKeys(en), 'hi-Latn keys must match en keys exactly')
assert.ok(!CHINESE_RE.test(JSON.stringify(en)), 'no Chinese in en locale')
assert.ok(!CHINESE_RE.test(JSON.stringify(hi)), 'no Chinese in hi-Latn locale')

// 6. Security & branding regression checks (from fresh whole-branch review)
assert.equal(adapter.normaliseManifest({ parts: ['../secret.json'] }), null, 'reject .. traversal in manifest')
assert.equal(adapter.normaliseManifest({ parts: ['/abs/file.json'] }), null, 'reject leading / in manifest')
assert.equal(adapter.normaliseManifest({ parts: ['sub\\file.json'] }), null, 'reject backslash in manifest')

const mainJs = fs.readFileSync(path.join(root, 'electron/main.js'), 'utf8')
assert.match(mainJs, /will-navigate/, 'electron/main.js must guard will-navigate')
assert.match(mainJs, /try\s*\{[\s\S]*decodeURIComponent/, 'electron/main.js must wrap decodeURIComponent')
assert.match(mainJs, /\\0/, 'electron/main.js must reject null bytes')

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
assert.ok(pkg.build.files.includes('build/icon.png'), 'build.files must include build/icon.png')
assert.equal(pkg.build.nsis.oneClick, false, 'NSIS installer must show wizard instead of one-click silent install')
assert.equal(pkg.build.nsis.license, 'build/terms.txt', 'NSIS installer must show Terms & Conditions license screen')
assert.ok(fs.existsSync(path.join(root, pkg.build.nsis.license)), 'build/terms.txt must exist')

const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8')
assert.match(viteCfg, /try\s*\{[\s\S]*decodeURIComponent/, 'vite.config.ts must wrap decodeURIComponent')

const fetcher = fs.readFileSync(path.join(root, 'src/utils/wordListFetcher.ts'), 'utf8')
assert.match(fetcher, /EXAMPLES\.version === '0'/, 'getExampleUrl must disable missing version 0 files')
assert.match(fetcher, /Array\.isArray\(words\)/, 'wordListFetcher must validate JSON array')

const examAnswers = fs.readFileSync(path.join(root, 'src/utils/examAnswers.ts'), 'utf8')
assert.ok(!/[；：]/.test(examAnswers), 'examAnswers.ts must not use full-width Chinese punctuation')

const checkClean = [
  'src/components/Header/index.tsx',
  'src/components/CanonicalAddress.tsx',
  'src/components/Slogan.tsx',
  'src/resources/customDictionaryIndex.ts',
  'src/pages/Analysis/format.ts',
  'src/utils/changelog.ts',
]
for (const rel of checkClean) {
  const txt = fs.readFileSync(path.join(root, rel), 'utf8')
  assert.ok(!CHINESE_RE.test(txt), `no Chinese in ${rel}`)
  assert.ok(!/qwerty\.kaiyi\.cool|Qwerty Learner/i.test(txt), `no upstream branding in ${rel}`)
}
assert.ok(!/zh-CN/.test(fs.readFileSync(path.join(root, 'src/pages/Analysis/format.ts'), 'utf8')), 'Analysis/format.ts must not default to zh-CN')

const indexTsx = fs.readFileSync(path.join(root, 'src/index.tsx'), 'utf8')
assert.match(indexTsx, /Capacitor/, 'src/index.tsx must detect native Capacitor Android platform')

console.log('ielts-adapters ok')
