// Performance + lazy-loading tests for the dictionary in js/app.js.
// Run from anywhere:  node tests/perf.test.mjs
// The pure dictionary core (between the perf-core markers in app.js) is extracted
// and exercised directly, including against the real dictionary data on disk.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const appSource = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const coreMatch = appSource.match(/\/\* perf-core:start[\s\S]*?\*\/([\s\S]*?)\/\* perf-core:end \*\//);
assert.ok(coreMatch, 'perf-core block found in js/app.js');
const core = new Function(coreMatch[1] +
  '; return { SEARCH_LIMIT, DICT_MANIFEST_URL, DICT_FALLBACK_FILES, INDEX_CHUNK,' +
  ' normaliseManifest, createDictIndex, addWordsToIndex, searchDict, loadDictionaryParts };')();
const { SEARCH_LIMIT, INDEX_CHUNK, normaliseManifest, createDictIndex,
  addWordsToIndex, searchDict, loadDictionaryParts } = core;

const okJson = data => ({ ok: true, status: 200, json: async () => data });
const notFound = { ok: false, status: 404, json: async () => { throw new Error('no body'); } };
const word = name => ({ name, hindi: { devanagari: 'अर्थ', hinglish: 'arth' }, english: 'meaning' });

/* ---------- Manifest parsing ---------- */
assert.deepEqual(
  normaliseManifest({ parts: [{ file: 'a.json', count: 2 }, 'data/b.json'], total: 5 }),
  { files: ['data/a.json', 'data/b.json'], total: 5 });
assert.deepEqual(normaliseManifest(['x.json', 'sub/y.json']),
  { files: ['data/x.json', 'sub/y.json'], total: null });
assert.deepEqual(
  normaliseManifest({ files: [{ path: 'data/p1.json', count: 10 }, { url: 'data/p2.json', count: 3 }] }),
  { files: ['data/p1.json', 'data/p2.json'], total: 13 }, 'total summed from part counts');
assert.equal(normaliseManifest(null), null);
assert.equal(normaliseManifest({ parts: [] }), null);
assert.equal(normaliseManifest({ parts: [{ name: 'Part 1' }] }), null,
  'display labels are never treated as files');
console.log('manifest parsing ok');

/* ---------- Lazy loading: manifest absent -> fallback, first part first, idle after ---------- */
{
  const events = [];
  const data = {
    'data/p1.json': [word('apple'), word('apply')],
    'data/p3.json': [word('banana')]
    // data/missing.json -> 404, data/boom.json -> network error
  };
  const state = await loadDictionaryParts({
    fallbackFiles: ['data/p1.json', 'data/missing.json', 'data/boom.json', 'data/p3.json'],
    fetchFn: async url => {
      events.push('fetch:' + url);
      if (url.endsWith('dictionary-manifest.json')) return notFound;
      if (url === 'data/boom.json') throw new Error('network down');
      return data[url] ? okJson(data[url]) : notFound;
    },
    idle: async () => { events.push('idle'); },
    onProgress: s => events.push('progress:' + s.words.length + (s.done ? ':done' : ''))
  });
  assert.equal(state.usedManifest, false, 'falls back when manifest is absent');
  assert.deepEqual(state.words.map(w => w.name), ['apple', 'apply', 'banana'],
    'order preserved, missing/broken parts skipped without crashing');
  assert.deepEqual(state.failed.map(f => f.file), ['data/missing.json', 'data/boom.json']);
  const firstProgress = events.indexOf('progress:2');
  assert.ok(firstProgress > events.indexOf('fetch:data/p1.json'), 'first part loads immediately');
  assert.ok(firstProgress < events.indexOf('fetch:data/missing.json'),
    'first part is usable before later parts are even fetched');
  assert.ok(events.indexOf('idle') > firstProgress, 'later parts wait for idle time');
  assert.equal(state.index.byName.get('banana').name, 'banana');
  console.log('lazy fallback + missing-part handling ok:', events.join(' '));
}

/* ---------- Lazy loading: manifest present, first part missing ---------- */
{
  const events = [];
  const state = await loadDictionaryParts({
    fetchFn: async url => {
      events.push('fetch:' + url);
      if (url.endsWith('dictionary-manifest.json')) {
        return okJson({ parts: [{ file: 'gone.json', count: 1 }, { file: 'here.json', count: 1 }] });
      }
      if (url === 'data/here.json') return okJson([word('zebra')]);
      return notFound;
    },
    idle: async () => { events.push('idle'); },
    onProgress: s => events.push('progress:' + s.words.length)
  });
  assert.equal(state.usedManifest, true);
  assert.equal(state.expectedTotal, 2);
  assert.deepEqual(state.words.map(w => w.name), ['zebra'], 'no crash when first part is missing');
  assert.ok(!events.includes('idle'),
    'next part loads immediately until some words are usable');
  console.log('manifest loading + missing first part ok');
}

/* ---------- Chunked indexing of one huge part ---------- */
{
  const big = Array.from({ length: INDEX_CHUNK + 10 }, (_, i) => word('w' + i));
  const progressSizes = [];
  let idleCalls = 0;
  const state = await loadDictionaryParts({
    fallbackFiles: ['data/big.json'],
    fetchFn: async url => url.endsWith('dictionary-manifest.json') ? notFound : okJson(big),
    idle: async () => { idleCalls++; },
    onProgress: s => progressSizes.push(s.words.length)
  });
  assert.equal(state.words.length, INDEX_CHUNK + 10);
  assert.deepEqual(progressSizes, [INDEX_CHUNK, INDEX_CHUNK + 10, INDEX_CHUNK + 10]);
  assert.ok(idleCalls >= 1, 'indexing yields between chunks');
  console.log('chunked indexing ok');
}

/* ---------- Real data: index build + search correctness and timing ---------- */
const parts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(p =>
  JSON.parse(fs.readFileSync(path.join(root, `data/angrezikeys-ielts-part${p}.json`), 'utf8')));
const words = parts.flat();
assert.ok(words.length > 20000, 'real dictionary loaded: ' + words.length);

let t0 = performance.now();
const index = createDictIndex();
addWordsToIndex(index, words);
const indexMs = performance.now() - t0;

assert.equal(index.byName.size, new Set(words.map(w => w.name)).size, 'Map index covers every word');
assert.equal(index.byName.get(words[0].name), words[0], 'Map returns the first entry, like find()');

const naive = q => words.filter(w => w.name.toLowerCase().includes(q)).slice(0, SEARCH_LIMIT);
for (const q of ['ca', 'cancel', 'ation', 'in', 'great', 'xyzqq', '  Cancel ']) {
  assert.deepEqual(searchDict(index, q).map(w => w.name), naive(q.trim().toLowerCase()).map(w => w.name),
    `indexed search matches old full-scan results for "${q}"`);
}
assert.equal(searchDict(index, 'in').length, SEARCH_LIMIT, 'results are capped');
assert.deepEqual(searchDict(index, 'a'), [], 'queries under 2 characters return nothing, as before');
assert.deepEqual(searchDict(index, ''), []);

const queries = ['ca', 'cancel', 'ation', 'in', 'tion', 'great', 'xyzqq', 'pre', 'ment', 'labour'];
const rounds = 200;
t0 = performance.now();
for (let r = 0; r < rounds; r++) for (const q of queries) searchDict(index, q);
const searchMs = performance.now() - t0;
t0 = performance.now();
for (let r = 0; r < rounds; r++) for (const q of queries) naive(q);
const naiveMs = performance.now() - t0;

const totalSearches = rounds * queries.length;
console.log(`real data: ${words.length} words, index built in ${indexMs.toFixed(1)} ms ` +
  `(${index.grams.size} prefix buckets)`);
console.log(`search: ${totalSearches} indexed searches in ${searchMs.toFixed(1)} ms ` +
  `(avg ${(searchMs / totalSearches).toFixed(3)} ms) vs naive full scan ${naiveMs.toFixed(1)} ms ` +
  `(avg ${(naiveMs / totalSearches).toFixed(3)} ms)`);
assert.ok(indexMs < 2000, 'index build stays well under 2 s on current data');
assert.ok(searchMs / totalSearches < 5, 'average indexed search under 5 ms');

console.log('perf ok');
