#!/usr/bin/env node
/**
 * Runs a TypeScript tooling script by bundling it with esbuild into a temporary
 * file under `node_modules/.cache/lui-run` so `.js` ESM specifiers resolve to
 * `.ts` sources while external packages resolve from the workspace `node_modules`.
 */
import { build } from 'esbuild';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , scriptArg, ...restArgs] = process.argv;
if (!scriptArg) {
  console.error('Usage: node tooling/run.mjs <script.ts> [...args]');
  process.exit(1);
}

const root = process.cwd();
const entry = resolve(root, scriptArg);
const cacheRoot = resolve(root, 'node_modules/.cache/lui-run');
mkdirSync(cacheRoot, { recursive: true });
const dir = mkdtempSync(join(cacheRoot, 'run-'));
const outfile = join(dir, 'script.mjs');

try {
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    packages: 'external',
    sourcemap: 'inline',
  });
  process.argv = [process.argv[0], entry, ...restArgs];
  await import(pathToFileURL(outfile).href);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
