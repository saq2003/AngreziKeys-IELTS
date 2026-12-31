// Generate build/icon.png (512x512) from build/icon.svg for electron-builder,
// which converts it to the Windows .ico during packaging.
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import path from 'path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
await sharp(path.join(root, 'build', 'icon.svg'), { density: 300 })
  .resize(512, 512)
  .png()
  .toFile(path.join(root, 'build', 'icon.png'));
console.log('build/icon.png created (512x512)');
