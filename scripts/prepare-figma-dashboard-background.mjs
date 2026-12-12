import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const assets = [
  {
    path: 'public/images/figma-dashboard-background.png',
    width: 1440,
    height: 972,
    label: 'desktop',
  },
  {
    path: 'public/images/figma-dashboard-background-mobile.png',
    width: 390,
    height: 820,
    label: 'mobile',
  },
];

for (const asset of assets) {
  const image = await readFile(resolve(root, asset.path));
  const isPng =
    image.length > 100_000 &&
    image.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  const width = isPng ? image.readUInt32BE(16) : 0;
  const height = isPng ? image.readUInt32BE(20) : 0;

  if (!isPng || width !== asset.width || height !== asset.height) {
    throw new Error(
      `The Figma ${asset.label} dashboard background must be a ${asset.width}×${asset.height} PNG.`,
    );
  }

  console.log(
    `Verified Figma ${asset.label} dashboard background (${width}×${height}, ${image.length} bytes).`,
  );
}
