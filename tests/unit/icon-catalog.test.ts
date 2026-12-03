import { describe, expect, it } from 'vitest';
import { icons, Database } from 'lucide';
import { buildSync } from 'esbuild';
import { findLucideIcon, lucideCatalog, searchLucideIcons, spanishIconQueries } from '../../src/foundations/icons/catalog.js';
import { getIcon, listIcons, registerLucideIcon } from '../../src/foundations/icons/index.js';

describe('offline Lucide catalog', () => {
  it('resolves upstream metadata, aliases and localized authoring terms', () => {
    expect(lucideCatalog.icons.length).toBeGreaterThan(2000);
    expect(new Set(lucideCatalog.icons.map(({ id }) => id)).size).toBe(lucideCatalog.icons.length);
    expect(findLucideIcon('align-right')?.id).toBe('text-align-end');
    expect(findLucideIcon('unlisted-made-up-icon')).toBeUndefined();
    expect(findLucideIcon('folder-open')?.keywords).toContain('directory');
    for (const [query, id] of Object.entries(spanishIconQueries)) {
      expect(searchLucideIcons(query, { synonyms: spanishIconQueries })[0]?.id).toBe(id);
    }
    expect(searchLucideIcons('database', { category: 'development' })[0]?.categories).toContain('development');
  });

  it('can register every official export through the existing SVG boundary', () => {
    for (const entry of lucideCatalog.icons) {
      const node = icons[entry.exportName as keyof typeof icons];
      expect(node, entry.exportName).toBeDefined();
      registerLucideIcon(`test-${entry.id}`, node);
    }
    expect(getIcon('test-database')?.body).toContain('<ellipse');
    expect(() => registerLucideIcon('invalid-logo', [['foreignObject', {}]])).toThrow('disallowed');
    expect(() => registerLucideIcon('invalid-handler', [['path', { onclick: 'invalid' }]])).toThrow('unsafe');
    expect(listIcons()).not.toContain('invalid-logo');
    expect(listIcons()).not.toContain('invalid-handler');
    registerLucideIcon('optional-attributes', [['path', { d: 'M1 1h2', fill: undefined, 'aria-label': 'A & "B"' }]]);
    expect(getIcon('optional-attributes')?.body).toBe('<path d="M1 1h2" aria-label="A &amp; &quot;B&quot;" />');
  });

  it('bundles a named Lucide import with no search metadata or unused geometry', () => {
    const { outputFiles } = buildSync({
      stdin: {
        contents: `import { Database } from 'lucide';
          import { registerLucideIcon } from '@simplelambda/lambdaui/icons';
          registerLucideIcon('database', Database);`,
        resolveDir: process.cwd(),
      },
      bundle: true,
      minify: true,
      write: false,
      platform: 'browser',
    });
    const output = outputFiles[0]?.text ?? '';
    const geometry = Database.find(([tag]) => tag === 'path')?.[1].d;
    expect(typeof geometry).toBe('string');
    expect(output).toContain(geometry);
    expect(output).not.toContain('Folder Open ·');
    expect(output).not.toContain('a-arrow-up');
    expect(Buffer.byteLength(output)).toBeLessThan(25000);
  });
});
