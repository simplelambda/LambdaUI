# LambdaUI

**LambdaUI** (`@simplelambda/lambdaui`) is an open-source, framework-agnostic Web Components library, design system, and machine-readable component contract developed by **SimpleLambda**.

## What LambdaUI Is

- **Generic & independent**: built on standard Custom Elements, Shadow DOM, CSS Custom Properties, and Form-Associated Custom Elements (Lit as an internal implementation detail). Works in plain HTML/JS, TypeScript, React 19, Vue 3, Svelte, Angular, and desktop WebViews (WebView2, WebKitGTK).
- **Contract-first**: every component publishes a schema-validated `x-lui` extension inside `custom-elements.json` describing its identity, properties, states, events, methods, slots, CSS parts, tokens, layout, and visual-editor metadata.
- **Theme-first**: 4-layer OKLCH token system with WCAG 2.2 AA contrast verification, built-in `light`, `dark`, `oled`, `system`, and `custom` themes, 3 densities (`compact`, `comfortable`, `spacious`), and scoped coexisting themes.
- **Accessibility-first**: semantic HTML inside Shadow DOM, keyboard navigation, `:focus-visible`, `prefers-reduced-motion`, RTL (`dir="rtl"`), and automated `axe-core` checks.

## What LambdaUI Is Not

- Not an application framework, router, or state manager.
- Not tied to LambdaFlow or SimpleAppStudio (zero proprietary dependencies).
- Not an internationalization (i18n) engine — all visible and accessible texts are externally configurable via attributes/properties and slots.

## Installation & Quick Start

```bash
npm install @simplelambda/lambdaui
```

Import the stylesheet and only the components you need (individual subpath imports keep bundles minimal and register only the imported custom elements):

```ts
import '@simplelambda/lambdaui/styles.css';
// Optional self-hosted Atkinson Hyperlegible Next & Mono fonts:
import '@simplelambda/lambdaui/fonts.css';

import '@simplelambda/lambdaui/button';
import '@simplelambda/lambdaui/input';
```

```html
<lui-input
  label="Project name"
  placeholder="Enter project name…"
  clear-label="Clear"
  clearable
></lui-input>
<lui-button variant="solid" tone="primary">Save changes</lui-button>
```

## Development & Gallery Commands

```bash
npm run gallery            # Serve the interactive HTML gallery on http://localhost:5173/examples/index.html
npm run dev                # Generate tokens/index and open the HTML gallery
npm run build:examples     # Build static HTTP gallery (dist-examples/static/) & file:// autonomous gallery (dist-examples/standalone/)
npm run build              # Clean, generate, compile TS, build CEM & browser bundle, copy assets, validate contracts
npm run manifest           # Regenerate custom-elements.json
npm run contract:validate  # Validate schema + manifest coherence + inventory
npm run test:unit          # Unit & contract negative tests (Node)
npm run test:browser       # Real browser component, form & axe-core tests (Vitest + Playwright Chromium)
npm run test:e2e           # Cross-browser E2E tests (Chromium + Firefox, including file:// standalone check)
npm run test:visual        # Visual regression tests (Playwright toHaveScreenshot)
npm run lint               # ESLint + Prettier check
npm run typecheck          # Strict TypeScript check
npm run create-component -- my-widget  # Scaffold a new contract-compliant component
npm run export-template -- page.dashboard ./out  # Export any reusable page/dialog/app template with standalone imports
```

### Reusable Templates (`templates/`)

LambdaUI ships a standalone catalog of reusable page templates, dialog models, and complete model applications described by [`templates/templates.json`](templates/templates.json):

- **Page Templates**: `dashboard`, `analytics-dashboard`, `data-management`, `search`, `detail`, `settings`, `settings-advanced`, `wizard`, `questionnaire`, `auth`, `workspace`.
- **Dialog Models**: `dialogs` (Confirmation, Delete, Create/Edit Record, Progress, Error, Compact About, Wide Settings, Fullscreen Editor, Slide-Over Drawer).
- **Model Applications**: `management-app` (persistent shell + CRUD + search + detail + settings) and `technical-workbench` (SplitPane editor + inspector + monitoring + status bar).

Export any template into your own project with `npm run export-template -- <template-id> <target-dir>`, or preview them full-screen via `npm run gallery` or `dist-examples/standalone/templates/`.

### Opening the Gallery Without Vite or Node.js

Run `npm run build:examples` once to generate two self-contained outputs from `examples/` and `templates/`:

- **Static HTTP**: serve `dist-examples/static/` with any static web server (e.g. `python3 -m http.server -d dist-examples/static 8080`).
- **Autonomous `file://` (double-click)**: open `dist-examples/standalone/index.html` directly from your file manager — uses classic IIFE bundles, local CSS/fonts, and relative navigation links with zero CORS errors.

## Documentation

- [Component Contract Specification v1](contract/specification/v1.md)
- [Design System & Themes](docs/design-system.md)
- [Events & Forms Guide](docs/events-and-forms.md)
- [Compatibility Matrix](docs/compatibility.md)
- [Creating & Extending Components](docs/extending.md)
- [Agent Instructions](AGENTS.md)
- [Contributing](CONTRIBUTING.md)
- [Third-Party Notices](THIRD_PARTY_NOTICES.md)

## License

MIT — see [LICENSE](LICENSE).

## Composition and Icons

See the [composition and icon authoring guide](docs/composition-and-icons.md) for toolbar recipes, the offline Lucide catalog, selective imports and editor integration. The [LambdaUI design skill](skills/lambdaui-design/SKILL.md) is also distributed in the npm package.
