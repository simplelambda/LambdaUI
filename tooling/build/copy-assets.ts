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
