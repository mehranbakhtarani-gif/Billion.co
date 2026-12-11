import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const assets = [
  {
    source: 'assets/figma-dashboard-background.png.b64',
    destination: 'public/images/figma-dashboard-background.png',
    width: 1440,
    height: 972,
    label: 'desktop',
  },
  {
    source: 'assets/figma-dashboard-background-mobile.png.b64',
    destination: 'public/images/figma-dashboard-background-mobile.png',
    width: 390,
    height: 820,
    label: 'mobile',
  },
];

for (const asset of assets) {
  const source = resolve(root, asset.source);
  const destination = resolve(root, asset.destination);
  const encoded = (await readFile(source, 'utf8')).trim();

  if (!encoded) {
    throw new Error(`The Figma ${asset.label} dashboard background asset is empty.`);
  }

  const image = Buffer.from(encoded, 'base64');
  const isPng = image.length > 100_000 && image.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  const width = isPng ? image.readUInt32BE(16) : 0;
  const height = isPng ? image.readUInt32BE(20) : 0;

  if (!isPng || width !== asset.width || height !== asset.height) {
    throw new Error(`The Figma ${asset.label} dashboard background must be a ${asset.width}×${asset.height} PNG.`);
  }

  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, image);
  console.log(`Prepared Figma ${asset.label} dashboard background (${width}×${height}, ${image.length} bytes).`);
}
