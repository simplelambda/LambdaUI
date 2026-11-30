import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

interface CemMember {
  kind?: string;
  name?: string;
  attribute?: string;
}

interface CemSlot {
  name?: string;
}

interface CemDeclaration {
  tagName?: string;
  members?: CemMember[];
  attributes?: Array<{ name: string }>;
  slots?: CemSlot[];
  'x-lui'?: {
    properties?: Array<{ name: string; attribute?: string | false }>;
    slots?: Array<{ name: string }>;
  };
}

interface CemManifest {
  modules?: Array<{ declarations?: CemDeclaration[] }>;
}

const GLOBAL_HTML_ATTRS = new Set([
  'id',
  'class',
  'style',
  'title',
  'slot',
  'part',
  'exportparts',
  'hidden',
  'tabindex',
  'role',
  'dir',
  'lang',
  'inert',
  'draggable',
  'contenteditable',
  'spellcheck',
  'autofocus',
  'popover',
  'popovertarget',
  'popovertargetaction',
  'is',
]);

const root = process.cwd();
const manifestPath = resolve(root, 'dist/custom-elements.json');
if (!existsSync(manifestPath)) {
  console.error('dist/custom-elements.json not found. Run `npm run manifest` or `npm run build` first.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as CemManifest;
const components = new Map<
  string,
  { attrs: Set<string>; slots: Set<string>; hasDefaultSlot: boolean }
>();

for (const mod of manifest.modules ?? []) {
  for (const decl of mod.declarations ?? []) {
    if (!decl.tagName || !decl.tagName.startsWith('lui-')) continue;
    const attrs = new Set<string>();
    for (const a of decl.attributes ?? []) {
      attrs.add(a.name.toLowerCase());
    }
    for (const m of decl.members ?? []) {
      if (m.attribute) attrs.add(m.attribute.toLowerCase());
      if (m.name && m.kind === 'field') {
        attrs.add(m.name.toLowerCase());
      }
    }
    for (const p of decl['x-lui']?.properties ?? []) {
      if (p.attribute && typeof p.attribute === 'string') {
        attrs.add(p.attribute.toLowerCase());
      } else if (p.attribute !== false) {
        attrs.add(p.name.toLowerCase());
      }
    }

    const slots = new Set<string>();
    let hasDefaultSlot = false;
    for (const s of decl.slots ?? []) {
      if (!s.name) hasDefaultSlot = true;
      else slots.add(s.name);
    }
    for (const s of decl['x-lui']?.slots ?? []) {
      if (!s.name) hasDefaultSlot = true;
      else slots.add(s.name);
    }

    components.set(decl.tagName, { attrs, slots, hasDefaultSlot });
  }
}

// Collect defined CSS custom properties from src/styles/lambdaui.css
const cssPath = resolve(root, 'src/styles/lambdaui.css');
const definedTokens = new Set<string>();
if (existsSync(cssPath)) {
  const css = readFileSync(cssPath, 'utf8');
  for (const m of css.matchAll(/(--lui-[a-z0-9-]+)\s*:/g)) {
    definedTokens.add(m[1]!);
  }
}

// Collect built-in icon names from src/foundations/icons/builtins.ts
const iconsPath = resolve(root, 'src/foundations/icons/builtins.ts');
const registeredIcons = new Set<string>();
if (existsSync(iconsPath)) {
  const iconSrc = readFileSync(iconsPath, 'utf8');
  for (const m of iconSrc.matchAll(/^\s*(?:['"]([a-z0-9-]+)['"]|([a-z0-9-]+))\s*:\s*['"`<]/gm)) {
    const name = m[1] ?? m[2];
    if (name) registeredIcons.add(name);
  }
}

// Collect .tpl-* classes from templates/shared/template-base.css
const tplCssPath = resolve(root, 'templates/shared/template-base.css');
const tplClasses = new Set<string>();
if (existsSync(tplCssPath)) {
  const tplCss = readFileSync(tplCssPath, 'utf8');
  for (const m of tplCss.matchAll(/\.(tpl-[a-z0-9-]+)/g)) {
    tplClasses.add(m[1]!);
  }
}

function collectHtml(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === 'node_modules' || entry === 'integrations' || entry === 'external-component') {
        continue;
      }
      collectHtml(full, acc);
    } else if (entry.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const files = [
  ...collectHtml(resolve(root, 'examples')),
  ...collectHtml(resolve(root, 'templates')),
];

const issues: string[] = [];

for (const file of files) {
  const rel = relative(root, file).replace(/\\/g, '/');
  const raw = readFileSync(file, 'utf8');
  // Strip <script> and HTML comments for tag auditing
  const withoutScripts = raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // 1. Audit <lui-*> tags and attributes (handling > inside quoted attribute values)
  for (const tagMatch of withoutScripts.matchAll(/<(lui-[a-z0-9-]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) {
    const tag = tagMatch[1]!.toLowerCase();
    const attrStr = tagMatch[2] ?? '';
    const spec = components.get(tag);
    if (!spec) {
      issues.push(`${rel}: unknown custom element <${tag}>`);
      continue;
    }

    // Parse attributes
    for (const attrMatch of attrStr.matchAll(
      /\s([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g,
    )) {
      const attrName = attrMatch[1]!.toLowerCase();
      const attrVal = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? '';
      if (
        GLOBAL_HTML_ATTRS.has(attrName) ||
        attrName.startsWith('aria-') ||
        attrName.startsWith('data-') ||
        attrName.startsWith('on')
      ) {
        continue;
      }
      if (!spec.attrs.has(attrName)) {
        issues.push(`${rel}: <${tag}> uses undocumented attribute "${attrName}"`);
      }

      // Check registered icon names
      if (
        (tag === 'lui-icon' && attrName === 'name') ||
        ((tag === 'lui-icon-button' || tag === 'lui-sidebar-item') && attrName === 'icon')
      ) {
        if (attrVal && !registeredIcons.has(attrVal)) {
          issues.push(`${rel}: <${tag} ${attrName}="${attrVal}"> references unregistered icon "${attrVal}"`);
        }
      }
    }
  }

  // 2. Audit var(--lui-*) references in <style> blocks
  for (const styleMatch of raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    const styleBody = styleMatch[1] ?? '';
    for (const varMatch of styleBody.matchAll(/var\(\s*(--lui-[a-z0-9-]+)/g)) {
      const token = varMatch[1]!;
      if (!definedTokens.has(token) && !token.startsWith('--lui-app-shell-')) {
        issues.push(`${rel}: references undefined token "${token}"`);
      }
    }
  }

  // 3. Audit .tpl-* classes in templates/
  if (rel.startsWith('templates/')) {
    for (const clsMatch of withoutScripts.matchAll(/class="([^"]*)"/g)) {
      for (const cls of clsMatch[1]!.split(/\s+/)) {
        if (cls.startsWith('tpl-') && !tplClasses.has(cls)) {
          issues.push(`${rel}: uses undefined template class ".${cls}"`);
        }
      }
    }
  }
}

if (issues.length > 0) {
  console.error(`Example/template contract audit found ${issues.length} issue(s):`);
  for (const issue of issues) {
    console.error(`  - ${issue}`);
  }
  process.exit(1);
}

console.log(`Example & template audit passed (${files.length} HTML files checked against ${components.size} contracts).`);
