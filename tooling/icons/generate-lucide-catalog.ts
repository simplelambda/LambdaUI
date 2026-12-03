import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Provide the extracted Lucide release directory.');
const upstream = resolve(source);
const npm = resolve('node_modules/lucide');
const { version } = JSON.parse(readFileSync(join(npm, 'package.json'), 'utf8')) as { version: string };

type UpstreamIcon = {
  tags: string[];
  categories: string[];
  aliases?: { name: string; deprecated?: boolean }[];
  'use-cases'?: string[];
};

function readCollection<T>(directory: string): Map<string, T> {
  const path = join(upstream, directory);
  return new Map(
    readdirSync(path).filter((file) => file.endsWith('.json')).sort().map((file) =>
      [file.slice(0, -5), JSON.parse(readFileSync(join(path, file), 'utf8')) as T]),
  );
}

const icons = readCollection<UpstreamIcon>('icons');
const groups = readCollection<{ tags: string[] }>('groups');
const categories = readCollection<{ title: string; description: string }>('categories');

function expand(values: string[], field: 'tags' | 'categories', seen: ReadonlySet<string>): string[] {
  return [...new Set(values.flatMap((entry) => {
    if (!entry.startsWith('$group:') && !entry.startsWith('$extends:')) return [entry];
    const [reference, name] = entry.split(':');
    if (!name || seen.has(entry)) throw new Error(`Invalid Lucide metadata reference: ${entry}`);
    const value = reference === '$group' && field === 'tags' ? groups.get(name)?.tags : icons.get(name)?.[field];
    if (!value) throw new Error(`Missing Lucide metadata reference: ${entry}`);
    return expand(value, field, new Set([...seen, entry]));
  }))];
}

const esm = join(npm, 'dist/esm');
const catalog = [...icons].map(([id, record]) => {
  const module = readFileSync(join(esm, 'icons', `${id}.mjs`), 'utf8');
  const exportName = /export \{ (\w+) as default \}/.exec(module)?.[1];
  if (!exportName) throw new Error(`Missing npm export for ${id}`);
  const keywords = expand(record.tags, 'tags', new Set());
  const name = id.replace(/(^|-)(\w)/g, (_, boundary: string, letter: string) =>
    `${boundary ? ' ' : ''}${letter.toUpperCase()}`);
  return {
    id,
    name,
    description: record['use-cases']?.[0] ?? (keywords.length ? `${name} · ${keywords.slice(0, 3).join(', ')}` : name),
    categories: expand(record.categories, 'categories', new Set()),
    keywords,
    aliases: (record.aliases ?? []).map((alias) => alias.name),
    exportName,
  };
});

const moduleCount = readdirSync(join(esm, 'icons')).filter((file) => file.endsWith('.mjs')).length;
if (catalog.length !== moduleCount) throw new Error('The Lucide source metadata and npm package inventories differ.');

const destination = resolve('src/foundations/icons');
writeFileSync(join(destination, 'lucide-catalog.json'), [
  '{',
  '  "collection": "lucide",',
  `  "version": ${JSON.stringify(version)},`,
  '  "package": "lucide",',
  '  "categories": [',
  [...categories].map(([id, { title, description }]) => '    ' + JSON.stringify({ id, title, description })).join(',\n'),
  '  ],',
  '  "icons": [',
  catalog.map((entry) => '    ' + JSON.stringify(entry)).join(',\n'),
  '  ]',
  '}',
  '',
].join('\n'));
copyFileSync(join(npm, 'LICENSE'), join(destination, 'LUCIDE-LICENSE.txt'));
console.log(`Generated the metadata for ${catalog.length} Lucide ${version} icons.`);
