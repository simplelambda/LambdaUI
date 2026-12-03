import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const srcStyles = resolve(root, 'src/styles');
const distStyles = resolve(root, 'dist/styles');

if (existsSync(srcStyles)) {
  mkdirSync(distStyles, { recursive: true });
  cpSync(srcStyles, distStyles, { recursive: true });
}

const cemSrc = resolve(root, 'custom-elements.json');
const cemDst = resolve(root, 'dist/custom-elements.json');
if (existsSync(cemSrc)) {
  cpSync(cemSrc, cemDst);
}

for (const file of ['LUCIDE-LICENSE.txt', 'lucide-catalog.json']) {
  cpSync(resolve(root, 'src/foundations/icons', file), resolve(root, 'dist/foundations/icons', file));
}
cpSync(resolve(root, 'skills/lambdaui-design'), resolve(root, 'dist/skills/lambdaui-design'), { recursive: true });
