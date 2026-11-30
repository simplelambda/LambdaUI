import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const rawName = process.argv[2]?.trim().toLowerCase();
if (!rawName || !/^[a-z][a-z0-9-]*$/.test(rawName)) {
  console.error('Usage: npm run create-component -- <kebab-name>  (e.g. "alert" or "status-dot")');
  process.exit(1);
}

const pascal = rawName
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join('');
const tagName = `lui-${rawName}`;
const className = `Lui${pascal}`;
const camel = pascal.charAt(0).toLowerCase() + pascal.slice(1);

const root = process.cwd();
const compDir = resolve(root, 'src/components', rawName);
if (existsSync(compDir)) {
  console.error(`Component directory already exists: src/components/${rawName}`);
  process.exit(1);
}

mkdirSync(compDir, { recursive: true });

writeFileSync(
  resolve(compDir, `${tagName}.contract.ts`),
  `import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.${rawName}',
    name: '${pascal}',
    description: 'Describe what ${pascal} does.',
    category: 'other',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: '${tagName}',
    entrypoint: '@simplelambda/lambdaui/${rawName}',
    stability: 'experimental',
  },
  properties: [],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Default content.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Surface background.' }],
    parts: [{ name: 'base', description: 'Root element.' }],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Default block element.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
  editor: {
    category: 'other',
    icon: 'layers',
    description: 'TODO: concise editor summary for ${className}.',
    defaultInsertProps: {},
    defaultSlotContent: '${className}',
  },
});
`,
  'utf8',
);

writeFileSync(
  resolve(compDir, `${tagName}.ts`),
  `import { css, html } from 'lit';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class ${className} extends LuiElement {
  static override styles = [
    baseReset,
    css\`
      :host {
        display: block;
      }
      .base {
        padding: var(--lui-surface-padding);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
      }
    \`,
  ];

  override render() {
    return html\`<div part="base" class="base"><slot></slot></div>\`;
  }
}

registerElement('${tagName}', ${className});

declare global {
  interface HTMLElementTagNameMap {
    '${tagName}': ${className};
  }
}
`,
  'utf8',
);

writeFileSync(
  resolve(compDir, 'index.ts'),
  `export { ${className} } from './${tagName}.js';
export { contract as ${camel}Contract } from './${tagName}.contract.js';
`,
  'utf8',
);

writeFileSync(
  resolve(compDir, `${tagName}.browser.test.ts`),
  `import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import './index.js';
import type { ${className} } from './index.js';

let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('${tagName}', () => {
  it('renders slotted content', async () => {
    container.innerHTML = '<${tagName}>Hello</${tagName}>';
    const el = container.querySelector('${tagName}') as ${className};
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
  });
});
`,
  'utf8',
);

const examplePath = resolve(root, 'examples/components', `${rawName}.html`);
if (!existsSync(examplePath)) {
  writeFileSync(
    examplePath,
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${pascal} — LambdaUI</title>
    <link rel="stylesheet" href="../shared/gallery.css" />
  </head>
  <body>
    <div class="gallery-shell">
      <nav id="gallery-nav" class="gallery-nav" aria-label="Gallery navigation"></nav>
      <div class="gallery-main">
        <header id="gallery-toolbar" class="gallery-toolbar"></header>
        <main class="gallery-content">
          <div class="page-header">
            <h1>${pascal} (<code>&lt;${tagName}&gt;</code>)</h1>
            <p>Describe what ${pascal} does.</p>
          </div>
          <section class="demo-section">
            <h2>Basic Usage</h2>
            <div class="demo-canvas">
              <${tagName}>Example content</${tagName}>
            </div>
          </section>
        </main>
      </div>
    </div>
    <script type="module">
      import '../shared/gallery.js';
      import '../../src/components/${rawName}/index.ts';
    </script>
  </body>
</html>
`,
    'utf8',
  );
}

console.log(`Scaffolded <${tagName}> in src/components/${rawName}/ and examples/components/${rawName}.html`);
console.log('Next steps: run `npm run generate && npm run manifest && npm run contract:validate` and link the page in examples/shared/gallery.js.');
