# AGENTS.md — Operational Guide for AI Agents

This file defines permanent architectural rules and workflows for any AI agent working on **LambdaUI** (`@simplelambda/lambdaui`).

## Core Rules (Non-Negotiable)

1. **No i18n engine**: LambdaUI does **not** implement translations, locale detection, or translation dictionaries. Every visible or accessible string inside a component MUST have a sensible English default and be configurable externally via a public property/attribute (marked `translatable: true` in its contract) or a slot.
2. **No business logic**: Components receive properties, render UI, and emit semantic events. Never add network calls, persistence, authentication, or domain workflows inside components.
3. **No LambdaFlow or SimpleAppStudio dependencies**: LambdaUI is a generic, standalone library. Never reference proprietary runtimes or globals.
4. **Contract-first (v1.1.0, bidirectional)**: Every component MUST have a co-located `lui-<name>.contract.ts` file typed with `LuiComponentContract`. Every public `@property` and public getter MUST be represented in the contract (classified as `configurable`, `observable` `readonly`, or `technical`). Every declaratively editable `array` or `object` property MUST define a JSON Schema Draft-07 `schema` (reusing `src/contract/schemas.ts` where applicable). Every `editor.defaultInsertProps`, `editor.defaultInsertSlots`, and `default` value MUST satisfy the public validator (`@simplelambda/lambdaui/contract/validator`). Restricted slots MUST declare structured `allowedContentTypes`, `allowsText`, and `allowedElements`. Never use `innerHTML` with dynamic/untrusted data in components or demos.
5. **No monolithic components**: Prefer small, composable components and slots over mega-components with dozens of incompatible boolean flags.
6. **Theme-first**: Never hardcode brand colors, fixed pixel heights, or arbitrary shadows in components. Always consume `--lui-*` tokens. Never seed public `--lui-*` custom properties on `:host` (use private `--_*` aliases reading `var(--lui-*, fallback)`).
7. **Accessibility-first (WCAG 2.2 AA)**: Use semantic HTML inside Shadow DOM (`<button>`, `<input>`, `<a>`, `<label>`, `<hr>`). Always set `font: inherit; color: inherit;` on wrapped native controls. Use `:focus-visible`, respect `prefers-reduced-motion`, and support `dir="rtl"`.
8. **Icon security boundary**: Never bypass `assertSafeSvgBody` in `src/foundations/icons/registry.ts`.
9. **HTML gallery & visual verification**: Every new component MUST have a dedicated page under `examples/components/<name>.html` linked in `examples/shared/gallery.js`. Always verify visual changes in a real browser and inspect screenshots.
10. **Skills**: When editing HTML/CSS/Shadow DOM/forms/overlays, consult `.agents/skills/modern-web-guidance` and `.agents/skills/web-design-guidelines`.

## Conventions

- **Icon-first**: Prefer a default-size ghost IconButton for familiar actions. Keep visible text when an action needs clarification. Consult the public icon catalog and the [LambdaUI design skill](skills/lambdaui-design/SKILL.md) before choosing IDs or composing editor chrome.

- **Tag prefix**: First-party components use `lui-<kebab-name>` registered via `registerElement('lui-<name>', Lui<Name>)`.
- **Events**: Native DOM events (`click`, `focus`, `blur`) when sufficient; `lui-*` custom events (`lui-input`, `lui-change`, `lui-open`, `lui-close`, `lui-clear`, `lui-remove`) for semantic payloads. Never emit duplicate equivalent events for one interaction.
- **Forms**: Form controls extend `LuiFormControl` (`static formAssociated = true`, `delegatesFocus: true`). In `formDisabledCallback`, never mutate the host `disabled` attribute.
- **Scaffolding**: Use `npm run create-component -- <name>` to create a new component skeleton.

## Required Validation Before Finishing Any Change

```bash
npm run lint
npm run typecheck
npm run build            # includes generate, tsc, manifest, bundle, copy-assets, contract:validate
npm run audit:examples   # validates all HTML examples & templates against component contracts
npm run build:examples   # builds static HTTP + file:// standalone gallery & templates
npm run test:unit
npm run test:browser
npm run test:e2e
npm run test:visual
```

See [contract/specification/v1.md](contract/specification/v1.md), [docs/design-system.md](docs/design-system.md), [docs/events-and-forms.md](docs/events-and-forms.md), and [docs/extending.md](docs/extending.md) for full details.
