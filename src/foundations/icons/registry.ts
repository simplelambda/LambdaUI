/**
 * Lightweight, tree-shakeable icon registry for LambdaUI.
 *
 * Security trust boundary:
 * Icons are registered exclusively via code (`registerIcon`, `registerIcons`,
 * `registerLucideIcon`). Every SVG body string is validated against a strict
 * safe-geometry allowlist before registration so untrusted strings cannot
 * inject `<script>`, `<foreignObject>`, inline event handlers (`on*=`), or
 * `javascript:` URLs.
 */

export interface IconDefinition {
  /** Inner SVG markup (e.g. `<path d="..." />`). Must contain only safe SVG geometry elements. */
  body: string;
  /** ViewBox string. Defaults to `'0 0 24 24'`. */
  viewBox?: string;
  /** Whether the icon uses stroke (`'stroke'`) or fill (`'fill'`). Defaults to `'stroke'`. */
  mode?: 'stroke' | 'fill';
}

const SAFE_SVG_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'g',
  'defs',
  'clippath',
  'title',
]);

const UNSAFE_ATTR_PATTERN = /\bon[a-z]+\s*=|javascript:|data:text\/html/i;

/**
 * Validates that an SVG inner-markup string contains only safe geometry tags
 * and no event handlers or executable URLs. Throws on violation.
 */
export function assertSafeSvgBody(name: string, body: string): void {
  if (UNSAFE_ATTR_PATTERN.test(body)) {
    throw new Error(`LambdaUI icon "${name}" rejected: unsafe attribute or URL scheme detected.`);
  }
  const tagMatches = body.matchAll(/<\/?\s*([a-zA-Z][\w:-]*)/g);
  for (const match of tagMatches) {
    const tag = (match[1] ?? '').toLowerCase();
    if (!SAFE_SVG_TAGS.has(tag)) {
      throw new Error(
        `LambdaUI icon "${name}" rejected: disallowed SVG tag <${tag}>. Allowed: ${[...SAFE_SVG_TAGS].join(', ')}.`,
      );
    }
  }
}

const registry = new Map<string, IconDefinition>();
const listeners = new Set<() => void>();

/** Registers or overrides a single icon by name after validating SVG safety. */
export function registerIcon(name: string, def: IconDefinition | string): void {
  const normalized: IconDefinition =
    typeof def === 'string' ? { body: def, viewBox: '0 0 24 24', mode: 'stroke' } : def;
  assertSafeSvgBody(name, normalized.body);
  registry.set(name, normalized);
  for (const fn of listeners) fn();
}

/** Registers multiple icons in one call after validating SVG safety. */
export function registerIcons(icons: Record<string, IconDefinition | string>): void {
  for (const [name, def] of Object.entries(icons)) {
    const normalized: IconDefinition =
      typeof def === 'string' ? { body: def, viewBox: '0 0 24 24', mode: 'stroke' } : def;
    assertSafeSvgBody(name, normalized.body);
    registry.set(name, normalized);
  }
  for (const fn of listeners) fn();
}

/**
 * Registers an icon exported by the `lucide` package (which uses `[tag, attrs][]`
 * icon nodes) without bundling unused Lucide icons.
 */
export function registerLucideIcon(
  name: string,
  iconNode: ReadonlyArray<readonly [string, Readonly<Record<string, string | number | undefined>>]>,
): void {
  const body = iconNode
    .map(([tag, attrs]) => {
      const attrStr = Object.entries(attrs)
        .filter(([key, value]) => key !== 'key' && value !== undefined)
        .map(([key, value]) => {
          if (!/^[a-zA-Z][\w:.-]*$/.test(key)) {
            throw new Error(`LambdaUI icon "${name}" rejected: invalid SVG attribute name.`);
          }
          const escaped = String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
            .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
          return `${key}="${escaped}"`;
        })
        .join(' ');
      return `<${tag} ${attrStr} />`;
    })
    .join('');
  registerIcon(name, { body, viewBox: '0 0 24 24', mode: 'stroke' });
}

/** Looks up a registered icon definition. */
export function getIcon(name: string): IconDefinition | undefined {
  return registry.get(name);
}

/** Returns all currently registered icon names. */
export function listIcons(): string[] {
  return [...registry.keys()].sort();
}

/** Subscribes to registry updates (used by `<lui-icon>` to re-render lazily registered icons). */
export function onIconsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
