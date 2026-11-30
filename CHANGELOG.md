# Changelog

All notable changes to `@simplelambda/lambdaui` are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/).

## [0.5.0] - 2026-11-30

### Added

- **Contract Specification v1.1.0 (Retrocompatible with v1.0.0)**: Extended `src/contract/types.ts` (including `payloadProperty` on events), `contract/schemas/lui-manifest-extension.schema.json`, `contract/specification/v1.md`, and deterministic manifest normalization (`src/contract/normalize.ts`) inside CEM generation so 100% of components in `dist/custom-elements.json` expose explicit `label`, `group`, `exposure`, `readonly`, `mutableAtRuntime`, `visuallyEditable`, `bindable`, `serializable`, `programmaticOnly`, `editor`, normalized slots/events/tokens/layout, and `propertyGroups`.
- **Shared JSON Schemas (`src/contract/schemas.ts`)**: Completed JSON Schema Draft-07 definitions for all 14 structured array properties (`Select.options`, `Combobox.options`, `CycleButton.options`, `SegmentedControl.options`, `DataTable.columns` with `x-programmatic: true` on `render`, `DataTable.rows`, `DataTable.actions`, `DataTable.selectedKeys`, `Chart.data`, `Breadcrumbs.items`, recursive `$defs`/`$ref` `TreeView.items`, `TreeView.expandedIds`, `Stepper.steps`, `Wizard.steps`) and reused them in typed event payloads.
- **Bidirectional AST Contract Validation**: Extended `tooling/contract/validate-contract.ts` with TypeScript AST analysis (`implementation -> contract`), mandatory schemas for editable array/object properties, AJV verification of `default` and `editor.defaultInsertProps`, `readonly` vs `visuallyEditable` coherence, `updatesProperty`/`payloadProperty` checks, `propertyGroups`/constraint reference validation, and negative unit test suites (`22/22` unit tests).
- **Generic Manifest-Driven Visual Inspector & External Component Demo**: Rewrote `examples/inspector/` with zero `innerHTML` dynamic injection, zero stale closures, true recursive JSON Schema editing (`object`, `array`, `$defs`/`$ref`, optional field add/remove), real AJV validation before applying values, live named/default slots + declarative child composition + JSON reconstruction, and explicit external module execution authorization. Expanded `examples/external-component/acme-kpi-board.js` + `acme-manifest.json` with safe DOM construction, nested objects/arrays (`sections`), optional fields, and named slots.
- **Public Reusable Contract Validator (`@simplelambda/lambdaui/contract/validator`)**: Extracted strict property and recursive declarative-tree validation (`validatePropertyValue`, `validateComponentProperties`, `validateDeclarativeNode`, `buildRegistryFromManifest`) into an independent subpath export (keeping AJV out of `dist/bundle/lambdaui.js`). Enforces strict runtime types, `uniqueItemKey`, cross-property candidate constraints, fail-closed JSON Schema compilation, structured slot constraints, composition rules, safe CSS tokens, and external component authorization gates.
- **Structured Slot Semantics, Event Mapping & Declarative Insertion Presets**: Enriched `ContractSlot` with `allowedContentTypes`, `allowedElements`, `minItems`, `maxItems`, and `defaultNodes`; added `event.valueSource` (`'payload' | 'property'`), `TreeView.lui-select` (`payloadProperty: 'id'` + `TREE_NODE_SCHEMA`), and `CycleButton.lui-change` (`CYCLE_OPTION_SCHEMA`); added declarative `editor.defaultInsertSlots` / `defaultInsertProps` presets (e.g. `Tabs`, `Select`, `CycleButton`, `Sidebar`, `RadioGroup`, `CheckboxGroup`, `DropdownMenu`, `ButtonGroup`, `SettingsSection`, `Popover`, `Tooltip`, `FormField`) validated recursively at build time.
- **Distribution & Packaging (`v0.5.0`)**: Exported `@simplelambda/lambdaui/contract` and `@simplelambda/lambdaui/contract/validator` in `package.json`, fixed `"customElements": "./dist/custom-elements.json"`, included `templates/` in package `files`, added automated `npm pack` distribution tests, updated `export-template` to emit Vite-buildable `index.html` projects (all 14 templates verified + real external `.tgz` install & `vite build` verified), and added `npm run audit:examples` to CI.

### Fixed

- Classified all previously undocumented public class fields: exposed `Sidebar.width` as an observable `readonly` property (and set `layout.resizable: true`, `interactiveResizable: true`) and classified `Radio.tabIndexValue` as `exposure: 'technical'`.

## [0.4.0] - Unreleased

### Added

- **Coherent Motion System**: Added semantic duration tokens (`--lui-duration-feedback`, `--lui-duration-state`, `--lui-duration-indicator`, `--lui-duration-overlay`, `--lui-duration-layout`), `--lui-ease-indicator`, `--lui-motion-scale`, declarative `[data-lui-motion="reduced" | "none"]` support (including nested theme scopes), and `setMotion()` runtime utility.
- **Shared Selection Indicator (`SelectionIndicatorController`)**: Reusable ResizeObserver-backed sliding indicator applied to `lui-sidebar`, `lui-tabs`, and `lui-segmented-control` with zero initial fly-in, scroll/RTL/resize sync, and reduced-motion support.
- **8 New Priority Components (73 total)**: `lui-stepper`, `lui-wizard`, `lui-settings-section`, `lui-settings-item` (with automatic accessible label bridging), `lui-drawer`, `lui-rating`, `lui-progress-ring`, and `lui-tree-view`.
- **Expanded Templates & Dialogs (14 templates)**: Added `wizard.html`, `questionnaire.html`, `analytics-dashboard.html`, `settings-advanced.html`; expanded `dialogs.html` with `size="sm | md | lg | full"` modals and `<lui-drawer>`; upgraded `export-template` to emit runnable `package.json` + `README.md` and included `templates/` in `package.json` `files`.
- **Automated Example & Template Contract Auditor (`npm run audit:examples`)**: Validates every HTML example and template against `custom-elements.json`, built-in icons, CSS tokens, and template utility classes.

### Improved & Fixed

- **Zero-FOUC Gallery Navigation**: Injected render-blocking `lambdaui.css`/`fonts.css` and synchronous pre-paint theme/density/dir/motion boot into `<head>` (Vite dev + `build:examples`), preserved sidebar scroll position, synced gallery version from `package.json`, and added a live Motion selector.
- **Deep Sidebar & AppShell Refinement**: Full-height `100%` Sidebar with drag/keyboard resizing (`resizable`, `expanded-width`, `min-width`, `max-width`, `lui-resize`), `header-compact` slot, empty header/footer hiding, persistent `<button>` DOM in `SidebarItem` across collapse/expand, and `AppShell` `padding="default | none"`, Escape dismissal, and automatic `inert` on closed overlay sidebars.
- **Interactive Controls, Overlays, DataTable & Chart**: Added tactile press feedback on action buttons, CSS Grid `0fr -> 1fr` + `inert` auto-height expansion on `lui-collapsible`, top-layer `@starting-style` + `transition-behavior: allow-discrete` animations and `size` presets on `lui-dialog`, `sticky-header` on `lui-data-table`, and negative/NaN/zero resilience + keyboard selection on `lui-chart`.
- Fixed `package.json` `"customElements"` to `"dist/custom-elements.json"` and resolved all 37 contract/token/class inconsistencies across examples and templates.

## [0.3.0] - Unreleased

### Added

- **9 New Application Components (65 total)**: `lui-popover`, `lui-menu-item`, `lui-dropdown-menu`, `lui-combobox`, `lui-confirm-dialog`, `lui-toast`, `lui-status-bar`, `lui-data-table` (sorting, multi-row selection, generic row actions, custom cell renderers, loading/empty/error states), and `lui-chart` (zero-dependency responsive SVG `bar`, `line`, `area`, and `donut` charts styled with `--lui-*` tokens).
- **Reusable Templates Catalog (`templates/`)**: Machine-readable `templates/templates.json` manifest, `npm run export-template` CLI, Dialog Models catalog (`dialogs.html`), 7 Page Templates (`dashboard`, `data-management`, `search`, `detail`, `settings`, `auth`, `workspace`), and 2 full-screen Model Applications (`management-app`, `technical-workbench`) built with persistent shared layouts.
- **Gallery & Examples Distribution**: Added `examples/components/layout-primitives.html` and `examples/components/advanced-data.html`, categorized gallery navigation linking all templates, and extended `npm run build:examples` to emit all 30 example pages and 10 templates for both static HTTP and `file://` standalone use.
- **Tests & Visual Baselines**: Added `tests/browser/iteration3.browser.test.ts` (37 browser tests total), expanded cross-browser E2E tests (24 tests across Chromium + Firefox), and added 4 new Playwright `toHaveScreenshot` visual baselines (13 total).

### Fixed

- `lui-cycle-button`: synchronized public `value` property with fallback option when `options` are provided without an explicit `value` (and reset to `''` on empty options).
- `lui-form-field`: added cross-Shadow-DOM accessibility bridge propagating `label`/`aria-label` and `invalid` state to slotted controls and forwarding label clicks.
- `lui-sidebar`: added scoped `MutationObserver` (`item.closest('lui-sidebar') === this`) so dynamic items inside groups synchronize automatically without leaking into nested sidebars.
- `lui-tabs`: added `MutationObserver` for dynamic panel changes and automatic fallback when `value` is invalid or disabled.
- `lui-split-pane`: ensured drag listeners are cleaned up on `pointercancel`, `lostpointercapture`, and `disconnectedCallback()`.
- `lui-app-shell`: added container-query responsive behavior (`sidebar-mode="auto | inline | overlay"`, `sidebar-open`, overlay backdrop, `lui-sidebar-close`).
- `lui-password-input`: added externally configurable `required-message` attribute/property.
- `LuiFormControl.setValidity`: guarded against `null` anchor elements before first render to prevent `ElementInternals.setValidity` `TypeError`.
- Completed `identity.kind` metadata across all 65 component contracts and added `npm run build:examples` to CI.

## [0.2.0] - Unreleased

### Added

- **Static & Autonomous `file://` Gallery Build (`npm run build:examples`)**: Generates `dist-examples/static/` (any static HTTP server) and `dist-examples/standalone/` (double-click `file://` via classic IIFE bundle and local relative assets) from the single `examples/` source tree.
- **Shared Action Foundations**: Consolidated `actionButtonStyles` in `src/primitives/action/` shared by `lui-button`, `lui-icon-button` (full variant × tone matrix), `lui-toggle-button`, and `lui-cycle-button`.
- **Contract Evolution**: Added compatible `identity.kind` (`primitive | component | composite | layout | template`), optional `composition` metadata (`components`, `exportedParts`, `replaceableRegions`), and strict `payloadSchema` enforcement for typed custom events.
- **New Fundamental Components**: `lui-cycle-button`, `lui-button-group`, `lui-password-input`, `lui-search-input`, `lui-number-input`, `lui-segmented-control`, `lui-slider`, `lui-avatar`, `lui-kbd`, `lui-alert`, `lui-tooltip`, `lui-dialog`, `lui-collapsible`, `lui-stack`, `lui-grid`, `lui-spacer`, `lui-surface`, `lui-card`.
- **Composite Family**: `lui-form-field`, `lui-empty-state`, `lui-metric-card`, `lui-page-header`, `lui-toolbar`, `lui-breadcrumbs`, `lui-pagination`.
- **Navigation & Reusable Layouts**: `lui-sidebar`, `lui-sidebar-group`, `lui-sidebar-item`, `lui-tabs`, `lui-tab-panel`, `lui-app-shell`, `lui-page-layout`, `lui-split-pane`, `lui-master-detail`.
- **Visual Regression**: Upgraded `tests/e2e/gallery.visual.ts` to Playwright `toHaveScreenshot()` assertions and verified custom element registration & layout stability across view switches.

### Fixed

- Corrected `package.json` `customElements` field to `dist/custom-elements.json` and expanded `sideEffects` so built-in icon registration and component definitions are never dropped by bundlers.

## [0.1.0] - Unreleased

### Added

- **Component Contract v1.0.0**: JSON Schema (`contract/schemas/lui-manifest-extension.schema.json`), specification (`contract/specification/v1.md`), synchronous Custom Elements Manifest integration (`x-lui`), and strict automated validator with negative tests.
- **Design System**: 4-layer OKLCH token architecture, WCAG 2.2 AA contrast verification, built-in `light`, `dark`, `oled`, `system`, and `custom` themes, 3 densities (`compact`, `comfortable`, `spacious`), scoped theme support, and optional self-hosted Atkinson Hyperlegible Next & Mono fonts.
- **Core Runtime & Primitives**: `LuiElement`, `LuiFormControl` (Form-Associated Custom Elements), `OverlayController` (`@floating-ui/dom` + native Popover top-layer promotion), `listbox-controller`, and SVG-validated icon registry.
- **22 Fundamental Components**: `lui-text`, `lui-heading`, `lui-label`, `lui-link`, `lui-button`, `lui-icon-button`, `lui-toggle-button`, `lui-input`, `lui-textarea`, `lui-checkbox`, `lui-checkbox-group`, `lui-radio`, `lui-radio-group`, `lui-switch`, `lui-select`, `lui-badge`, `lui-tag`, `lui-progress-bar`, `lui-skeleton`, `lui-divider`, `lui-icon`, `lui-spinner`.
- **HTML Component Gallery**: Interactive pages for foundations, all 22 components, basic HTML form composition, external third-party component, and Vanilla/React 19/Vue 3 integrations.
- **Tooling**: Component scaffolder (`npm run create-component`), unit/contract/browser/E2E/visual test suites, and GitHub Actions CI.
