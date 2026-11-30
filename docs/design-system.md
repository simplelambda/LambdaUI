# Design System & Theming

## Four-Layer Token Architecture

1. **Primitives (`--lui-palette-*`, `--lui-space-*`, `--lui-text-*`, `--lui-radius-*`)**: OKLCH colour ramps (11 steps per hue, 19 neutral steps) and 4px-based spacing scales.
2. **Semantic roles (`--lui-bg`, `--lui-surface`, `--lui-text-primary`, `--lui-accent`, `--lui-on-accent`, `--lui-success`, `--lui-warning`, `--lui-danger`, `--lui-info`, `--lui-focus-ring-color`, `--lui-disabled-*`)**: Mapped per theme. Foreground colours on solid fills (`--lui-on-*`) are computed via WCAG 2.2 contrast (`pickReadable`), never assumed to be white.
3. **Component tokens (`--lui-button-radius`, `--lui-input-radius`, `--lui-icon-size`, `--lui-spinner-size`)**: Optional targeted overrides.
4. **Local overrides**: Consumers can override any token on any ancestor or host element.

## Built-in Themes & Scoped Coexistence

Set `data-lui-theme` on `<html>` or on any section container:

- `light` (default)
- `dark`
- `oled` (pure `#000` background)
- `system` (follows `prefers-color-scheme`)
- `custom` (Warm Slate & Indigo example theme)

Two or more themes can coexist on the same page by setting `data-lui-theme` on sibling containers.

## Density

Set `data-lui-density="compact" | "comfortable" | "spacious"` globally or on a subtree. Control heights and padding scale cleanly without breaking alignment.

## Runtime Utilities (`@simplelambda/lambdaui/theme`)

```ts
import { setTheme, setDensity, applyAccent, clearAccent } from '@simplelambda/lambdaui/theme';

setTheme('dark');
setDensity('compact');
applyAccent('#d97706'); // automatically picks readable dark/light --lui-on-accent
```

LambdaUI never writes to `localStorage` or persists theme state — the host application owns persistence.
