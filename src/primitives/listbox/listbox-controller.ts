/**
 * Shared option data model and keyboard navigation helpers for Select,
 * Combobox, and MultiSelect.
 */

export interface ListboxOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
  description?: string;
}

/**
 * Finds the next non-disabled option index in `direction` (`1` or `-1`),
 * wrapping around the list. Returns `-1` if all options are disabled.
 */
export function findNextEnabledIndex(
  options: ReadonlyArray<ListboxOption>,
  currentIndex: number,
  direction: 1 | -1,
): number {
  const len = options.length;
  if (len === 0) return -1;
  for (let step = 1; step <= len; step++) {
    const idx = (currentIndex + direction * step + len) % len;
    if (!options[idx]?.disabled) return idx;
  }
  return -1;
}

/** Finds the first non-disabled option index, or `-1`. */
export function findFirstEnabledIndex(options: ReadonlyArray<ListboxOption>): number {
  return options.findIndex((o) => !o.disabled);
}

/** Finds the last non-disabled option index, or `-1`. */
export function findLastEnabledIndex(options: ReadonlyArray<ListboxOption>): number {
  for (let i = options.length - 1; i >= 0; i--) {
    if (!options[i]?.disabled) return i;
  }
  return -1;
}

/**
 * Typeahead helper: matches printable key prefixes against option labels,
 * starting after `currentIndex`.
 */
export function findTypeaheadIndex(
  options: ReadonlyArray<ListboxOption>,
  query: string,
  currentIndex: number,
): number {
  const q = query.trim().toLowerCase();
  if (!q) return -1;
  const len = options.length;
  for (let step = 1; step <= len; step++) {
    const idx = (currentIndex + step) % len;
    const opt = options[idx];
    if (opt && !opt.disabled && opt.label.toLowerCase().startsWith(q)) {
      return idx;
    }
  }
  return -1;
}

/** Groups flat options by their optional `group` label while preserving order. */
export function groupOptions(
  options: ReadonlyArray<ListboxOption>,
): Array<{ group: string | null; items: Array<{ option: ListboxOption; index: number }> }> {
  const groups: Array<{
    group: string | null;
    items: Array<{ option: ListboxOption; index: number }>;
  }> = [];
  const map = new Map<string | null, { group: string | null; items: Array<{ option: ListboxOption; index: number }> }>();

  options.forEach((option, index) => {
    const key = option.group ?? null;
    let bucket = map.get(key);
    if (!bucket) {
      bucket = { group: key, items: [] };
      map.set(key, bucket);
      groups.push(bucket);
    }
    bucket.items.push({ option, index });
  });

  return groups;
}
