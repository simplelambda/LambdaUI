# Creating & Extending Components

LambdaUI supports two clean extension models without modifying the core library:

## 1. Composition

Combine existing `<lui-*>` elements using standard HTML, slots, and CSS custom properties. Business logic and translations stay in the host application.

## 2. Authoring a New Component in Code

### First-party component (inside this repository)

```bash
npm run create-component -- status-dot
npm run generate && npm run manifest && npm run contract:validate
```

### External third-party component

See [examples/external-component/acme-kpi-board.js](../examples/external-component/acme-kpi-board.js) and its standalone manifest [examples/external-component/acme-manifest.json](../examples/external-component/acme-manifest.json):

1. Author a standard Custom Element (extending `LuiElement` from `@simplelambda/lambdaui/core`, `LitElement`, or plain `HTMLElement`).
2. Consume `--lui-*` semantic tokens for automatic theme & density compatibility.
3. Publish a Custom Elements Manifest containing an `x-lui` contract (v1.1.0) normalized with `normalizeContract(...)` from `@simplelambda/lambdaui/contract` and validated against `@simplelambda/lambdaui/contract/schema.json`.
4. Any generic visual editor (such as the demo in `examples/inspector/index.html`) can load your manifest, instantiate your component, edit all typed properties/arrays/objects/slots/tokens, observe readonly getters, and log typed events without a single line of component-specific code.

### Discovering & Consuming the Contract from an Installed Package

```ts
import manifest from '@simplelambda/lambdaui/custom-elements.json' with { type: 'json' };
import { normalizeContract } from '@simplelambda/lambdaui/contract';
```

`package.json` exposes `"customElements": "dist/custom-elements.json"`, `"./custom-elements.json"`, `"./contract/schema.json"`, `"./contract"`, and `"./tokens.json"` so external tools never need access to the source repository.
