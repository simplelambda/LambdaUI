import data from './lucide-catalog.json' with { type: 'json' };
import { normalizeIconQuery, searchIcons, type IconCatalogEntry } from './search.js';

export { searchIcons, type IconCatalogEntry } from './search.js';

export interface LucideCatalogEntry extends IconCatalogEntry {
  description: string;
  categories: readonly string[];
  keywords: readonly string[];
  aliases: readonly string[];
  /** A named export from the official vanilla package. */
  exportName: string;
}

export const lucideCatalog: {
  readonly collection: string;
  readonly version: string;
  readonly package: string;
  readonly categories: readonly { readonly id: string; readonly title: string; readonly description: string }[];
  readonly icons: readonly Readonly<LucideCatalogEntry>[];
} = data;

const byId = new Map(lucideCatalog.icons.map((entry) => [entry.id, entry]));
const byAlias = new Map(lucideCatalog.icons.flatMap((entry) =>
  entry.aliases.map((alias) => [alias, entry] as const),
));

/** Looks up a canonical ID or upstream alias without registering or loading SVG. */
export function findLucideIcon(id: string): Readonly<LucideCatalogEntry> | undefined {
  return byId.get(id) ?? byAlias.get(id);
}

/** Optional exact-phrase search terms for Spanish authoring workflows. */
export const spanishIconQueries: Readonly<Record<string, string>> = {
  guardar: 'save',
  importar: 'upload',
  ejecutar: 'play',
  usuario: 'user',
  'inteligencia artificial': 'brain-circuit',
  'alinear a la derecha': 'text-align-end',
  'editar imagen': 'image-upscale',
  'base de datos': 'database',
  'abrir carpeta': 'folder-open',
  'configurar paneles': 'panels-top-left',
};

export function searchLucideIcons(
  query: string,
  options: { category?: string; synonyms?: Readonly<Record<string, string>> } = {},
): readonly Readonly<LucideCatalogEntry>[] {
  const key = normalizeIconQuery(query);
  const term = options.synonyms && Object.hasOwn(options.synonyms, key) ? options.synonyms[key] : query;
  return searchIcons(lucideCatalog.icons, term ?? query, options.category);
}
