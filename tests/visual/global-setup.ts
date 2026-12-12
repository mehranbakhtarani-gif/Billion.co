import fs from 'node:fs';
import path from 'node:path';

export default async function globalSetup() {
  const root = process.cwd();
  const encoded = path.join(root, 'tests/visual/baselines/dashboard-44-2.png.base64');
  const decoded = path.join(root, 'tests/visual/baselines/dashboard-44-2.png');
  if (!fs.existsSync(encoded)) throw new Error('Missing Figma baseline for node 44:2');
  fs.writeFileSync(decoded, Buffer.from(fs.readFileSync(encoded, 'utf8').trim(), 'base64'));
}
