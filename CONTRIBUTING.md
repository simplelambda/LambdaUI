# Contributing to LambdaUI

Thank you for contributing to LambdaUI!

## Development Setup

```bash
npm ci
npm run gallery
```

Open `http://localhost:5173/examples/index.html` to browse the interactive HTML gallery.

## Adding a Component

1. Scaffold the component:
   ```bash
   npm run create-component -- my-component
   ```
2. Define the public API in `src/components/my-component/lui-my-component.contract.ts` first.
3. Implement `src/components/my-component/lui-my-component.ts` using `--lui-*` tokens and semantic HTML.
4. Add real browser tests covering interaction, keyboard navigation, accessibility (`axe-core`), and forms (if applicable).
5. Complete `examples/components/my-component.html` and link it in `examples/shared/gallery.js`.
6. Run the full verification suite:
   ```bash
   npm run check
   npm run test:e2e
   npm run test:visual
   ```

## Standards

- Strict TypeScript, zero `any` leaks.
- All visible/accessible texts configurable via properties or slots (no internal i18n engine).
- WCAG 2.2 AA contrast and keyboard operability.
- Breaking changes to tag names, properties, events, slots, CSS parts, or `--lui-*` tokens require a SemVer MAJOR bump.
