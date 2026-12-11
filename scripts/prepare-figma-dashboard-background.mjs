import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const source = resolve(root, 'assets/figma-dashboard-background.png.b64');
const destination = resolve(root, 'public/images/figma-dashboard-background.png');
const encoded = (await readFile(source, 'utf8')).trim();

if (!encoded) {
  throw new Error('The Figma dashboard background asset is empty.');
}

await mkdir(dirname(destination), { recursive: true });
const image = Buffer.from(encoded, 'base64');
if (image.length < 100_000 || image.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
  throw new Error('The Figma dashboard background is not a valid PNG.');
}
await writeFile(destination, image);
console.log(`Prepared Figma dashboard background (${image.length} bytes).`);
