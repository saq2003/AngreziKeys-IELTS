// Prepare the Capacitor web bundle (www/) from the static site.
// Copies only what the app needs at runtime — including the full
// 700,000-word dictionary (data/) so the Android app works offline.
// The logo files are copied byte-for-byte, never modified.
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const www = path.join(root, 'www');

await rm(www, { recursive: true, force: true });
await mkdir(www, { recursive: true });

const entries = [
  'index.html',
  '404.html',
  'css',
  'js',
  'data',
  'logo.svg',
  'logo.png',
  'favicon.svg',
  'favicon.png',
  'site.webmanifest',
];
for (const entry of entries) {
  await cp(path.join(root, entry), path.join(www, entry), { recursive: true });
}
console.log('www/ prepared for Capacitor (offline dictionary included)');
