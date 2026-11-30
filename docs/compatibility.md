# Compatibility Matrix

## Verified Browsers (Automated Tests)

| Engine / Browser                       | Tested Version                      | Status                    | Notes                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------- | ----------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chromium** (Blink / WebView2 engine) | 159 (Playwright)                    | **Verified**              | Unit, browser (axe-core), E2E, and visual tests pass.                                                                                                                                                                                                                                                                             |
| **Firefox** (Gecko)                    | 159 (Playwright)                    | **Verified**              | E2E tests (themes, density, RTL, FormData, integrations) pass.                                                                                                                                                                                                                                                                    |
| **WebKit / WebKitGTK**                 | Local system `webkitgtk-6.0 2.54.2` | **Not automated locally** | Playwright's bundled WebKit requires system `libicudata.so.74` / `libxml2.so.2` not present on this Arch/CachyOS host. All APIs used (Shadow DOM, `ElementInternals` FACE, `::part`, `@floating-ui/dom`, progressive Popover feature-detection) are Baseline Widely Available and compatible with Safari 16.4+ / WebKitGTK 2.40+. |

## Verified Consumption Environments

| Environment                       | Example                          | Verified              | Integration Notes                                                                         |
| --------------------------------- | -------------------------------- | --------------------- | ----------------------------------------------------------------------------------------- |
| **Vanilla HTML + Browser Bundle** | `examples/integrations/vanilla/` | **Yes (E2E)**         | Import `/dist/styles/lambdaui.css` and `/dist/bundle/lambdaui.js`.                        |
| **TypeScript (strict ESM)**       | `src/`, `tests/`                 | **Yes (tsc)**         | Full `.d.ts` declarations and `HTMLElementTagNameMap` augmentation.                       |
| **React 19**                      | `examples/integrations/react/`   | **Yes (E2E)**         | Native custom element prop & `onlui-*` event binding works out of the box in React 19.    |
| **Vue 3**                         | `examples/integrations/vue/`     | **Yes (E2E)**         | Configure `app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('lui-')`. |
| **Svelte / Angular**              | —                                | **Not yet automated** | Standard Custom Elements compatible; dedicated examples planned for iteration 2.          |
