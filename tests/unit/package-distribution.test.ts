import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

describe('Package distribution integrity (@simplelambda/lambdaui)', () => {
  it('points customElements to ./dist/custom-elements.json and the file exists', () => {
    expect(pkg.customElements).toBe('./dist/custom-elements.json');
    expect(existsSync(resolve(root, pkg.customElements))).toBe(true);
  });

  it('resolves all static package.json exports targets on disk', () => {
    for (const [subpath, target] of Object.entries(pkg.exports as Record<string, unknown>)) {
      if (subpath.includes('*')) continue;
      if (typeof target === 'string') {
        expect(existsSync(resolve(root, target)), `Missing export target ${target}`).toBe(true);
      } else if (target && typeof target === 'object') {
        for (const file of Object.values(target as Record<string, string>)) {
          expect(existsSync(resolve(root, file)), `Missing export target ${file}`).toBe(true);
        }
      }
    }
  });

  it('includes public entrypoints, validator, manifest, schema, and templates in npm pack', () => {
    const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: root,
      encoding: 'utf8',
    });
    const parsed = JSON.parse(raw) as
      | Array<{ files: Array<{ path: string }> }>
      | Record<string, { files: Array<{ path: string }> }>;
    const pkgEntry = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0];
    const files = new Set((pkgEntry?.files ?? []).map((f) => f.path));

    const requiredFiles = [
      'dist/index.js',
      'dist/index.d.ts',
      'dist/foundations/icons/lucide-catalog.json',
      'dist/foundations/icons/catalog.js',
      'dist/foundations/icons/LUCIDE-LICENSE.txt',
      'dist/skills/lambdaui-design/SKILL.md',
      'dist/custom-elements.json',
      'dist/contract/index.js',
      'dist/contract/index.d.ts',
      'dist/contract/validator.js',
      'dist/contract/validator.d.ts',
      'dist/bundle/lambdaui.js',
      'contract/schemas/lui-manifest-extension.schema.json',
      'contract/specification/v1.md',
      'templates/templates.json',
    ];
    for (const req of requiredFiles) {
      expect(files.has(req), `Expected "${req}" in npm pack tarball`).toBe(true);
    }
  });

  it('keeps AJV out of the standalone browser component bundle', () => {
    const bundle = readFileSync(resolve(root, 'dist/bundle/lambdaui.js'), 'utf8');
    expect(bundle).not.toContain('ajv-formats');
    expect(bundle).not.toContain('compileSchema');
    expect(bundle).not.toContain('circle-exclamation-point');
  });
});
