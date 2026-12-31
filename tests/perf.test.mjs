import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const adapterUrl = new URL(`file:///${path.join(root, 'src/resources/ieltsDictionary.ts').replace(/\\/g, '/')}`).href
const { SEARCH_LIMIT, normaliseManifest, createDictIndex, addWordsToIndex, searchDict } = await import(adapterUrl)

assert.deepEqual(
  normaliseManifest({ parts: [{ file: 'a.json', count: 2 }, 'data/b.json'], total: 5 }),
  { files: ['data/a.json', 'data/b.json'], total: 5 },
)
assert.deepEqual(normaliseManifest(['x.json', 'sub/y.json']), { files: ['data/x.json', 'data/sub/y.json'], total: null })
assert.deepEqual(
  normaliseManifest({ files: [{ path: 'data/p1.json', count: 10 }, { url: 'data/p2.json', count: 3 }] }),
  { files: ['data/p1.json', 'data/p2.json'], total: 13 },
)
assert.equal(normaliseManifest(null), null)
assert.equal(normaliseManifest({ parts: [] }), null)
assert.equal(normaliseManifest({ parts: [{ name: 'Part 1' }] }), null)
console.log('manifest parsing ok')

const availableParts = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  .map((p) => path.join(root, `data/angrezikeys-ielts-part${p}.json`))
  .filter((filePath) => fs.existsSync(filePath))
assert.ok(availableParts.length >= 2, 'at least 2 real dictionary parts present')

const words = availableParts.flatMap((filePath) => JSON.parse(fs.readFileSync(filePath, 'utf8')))
assert.ok(words.length >= 8000, `real dictionary loaded: ${words.length}`)

let t0 = performance.now()
const index = createDictIndex()
addWordsToIndex(index, words)
const indexMs = performance.now() - t0

assert.equal(index.byName.size, new Set(words.map((w) => w.name)).size)
assert.equal(index.byName.get(words[0].name), words[0])

const naive = (q) => words.filter((w) => w.name.toLowerCase().includes(q)).slice(0, SEARCH_LIMIT)
for (const q of ['ca', 'cancel', 'ation', 'in', 'great', 'xyzqq', '  Cancel ']) {
  assert.deepEqual(
    searchDict(index, q).map((w) => w.name),
    naive(q.trim().toLowerCase()).map((w) => w.name),
    `indexed search matches full scan for "${q}"`,
  )
}
assert.equal(searchDict(index, 'in').length, SEARCH_LIMIT)
assert.deepEqual(searchDict(index, 'a'), [])
assert.deepEqual(searchDict(index, ''), [])

const queries = ['ca', 'cancel', 'ation', 'in', 'tion', 'great', 'xyzqq', 'pre', 'ment', 'labour']
const rounds = 200
t0 = performance.now()
for (let r = 0; r < rounds; r++) for (const q of queries) searchDict(index, q)
const searchMs = performance.now() - t0

console.log(`real data: ${words.length} words from ${availableParts.length} parts, index ${indexMs.toFixed(1)} ms`)
console.log(`search: ${rounds * queries.length} queries in ${searchMs.toFixed(1)} ms`)
assert.ok(indexMs < 2000)
assert.ok(searchMs / (rounds * queries.length) < 5)
console.log('perf ok')
