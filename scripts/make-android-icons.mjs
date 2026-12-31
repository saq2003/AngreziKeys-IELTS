// Generate Android launcher icons from the existing logo.png.
// The logo artwork itself is not changed — only resized copies are written
// into the Capacitor-generated android/ project.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'logo.png');
const resDir = path.join(root, 'android', 'app', 'src', 'main', 'res');

const densities = [
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192],
];
const names = ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'];

for (const [folder, size] of densities) {
  const dir = path.join(resDir, folder);
  await mkdir(dir, { recursive: true });
  for (const name of names) {
    const targetSize = name.includes('foreground') ? Math.round(size * 2.25) : size;
    await sharp(source)
      .resize(targetSize, targetSize, { fit: 'contain', background: { r: 6, g: 15, b: 30, alpha: 1 } })
      .png()
      .toFile(path.join(dir, name));
  }
}
console.log('Android launcher icons generated from logo.png');
