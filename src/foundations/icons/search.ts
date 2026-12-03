export interface IconCatalogEntry {
  id: string;
  name: string;
  description?: string;
  categories?: readonly string[];
  keywords?: readonly string[];
  aliases?: readonly string[];
}

/** Fold accents and common icon-name separators without selecting a locale. */
export function normalizeIconQuery(value: string): string {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/** Search caller-provided metadata. Exact names and aliases rank above keyword matches. */
export function searchIcons<T extends IconCatalogEntry>(
  entries: readonly T[], query: string, category = '',
): T[] {
  const phrase = normalizeIconQuery(query);
  const terms = phrase ? phrase.split(' ') : [];
  const matches: { entry: T; rank: number }[] = [];
  for (const entry of entries) {
    if (category && !entry.categories?.includes(category)) continue;
    if (!terms.length) {
      matches.push({ entry, rank: 0 });
      continue;
    }

    const names = [entry.id, entry.name, ...(entry.aliases ?? [])].map(normalizeIconQuery);
    if (names.includes(phrase)) {
      matches.push({ entry, rank: 0 });
      continue;
    }

    const metadata = normalizeIconQuery([
      ...names, entry.description ?? '', ...(entry.keywords ?? []), ...(entry.categories ?? []),
    ].join(' '));
    if (terms.every((term) => metadata.includes(term))) {
      const startsWithPhrase = names.some((name) => name.startsWith(phrase));
      const inName = names.some((name) => terms.every((term) => name.includes(term)));
      matches.push({ entry, rank: startsWithPhrase ? 1 : inName ? 2 : 3 });
    }
  }
  return matches.sort((a, b) => a.rank - b.rank).map(({ entry }) => entry);
}
