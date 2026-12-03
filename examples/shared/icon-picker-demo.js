import { icons } from 'lucide';
import { lucideCatalog, findLucideIcon, spanishIconQueries } from '../../src/foundations/icons/catalog.ts';

export function configureIconPicker(picker, registerLucideIcon) {
  const localizedKeywords = new Map(
    Object.entries(spanishIconQueries).map(([keyword, id]) => [id, keyword]),
  );
  picker.addEventListener('lui-preview-request', ({ detail }) => {
    for (const id of detail.names) {
      const match = findLucideIcon(id);
      const icon = match && icons[match.exportName];
      if (icon) registerLucideIcon(id, icon);
    }
  });
  picker.categoryLabels = Object.fromEntries(lucideCatalog.categories.map(({ id, title }) => [id, title]));
  picker.catalog = lucideCatalog.icons.map((entry) => {
    const keyword = localizedKeywords.get(entry.id);
    return keyword ? { ...entry, keywords: [keyword, ...entry.keywords] } : entry;
  });
}
