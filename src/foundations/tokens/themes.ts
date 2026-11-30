/**
 * Semantic theme definitions (token level 2).
 *
 * Themes map primitive palette values to semantic roles (`--lui-bg`,
 * `--lui-surface`, `--lui-text-primary`, `--lui-accent`, etc.).
 * Components only consume level-2 semantic tokens (via level-3 `--lui-<comp>-*`
 * overrides) and never hardcode raw colours.
 *
 * Text colour on accent and semantic solid fills (`--lui-on-accent`, etc.) is
 * computed with WCAG 2.x contrast (`pickReadable`), never assumed to be white.
 */
import {
  formatOklch,
  pickReadable,
  type Oklch,
} from './color.js';
import {
  createNeutralRamp,
  createRamp,
  neutral,
  palettes,
  type NeutralRamp,
  type Ramp,
} from './palette.js';

export type ThemeName = 'light' | 'dark' | 'oled' | 'custom';

export interface ThemeSpec {
  name: ThemeName;
  colorScheme: 'light' | 'dark';
  tokens: Record<string, string>;
}

const WHITE: Oklch = { l: 0.995, c: 0, h: 0 };
const INK: Oklch = { l: 0.16, c: 0.01, h: 225 };

function buildIntentTokens(
  prefix: string,
  ramp: Ramp,
  mode: 'light' | 'dark',
): Record<string, string> {
  if (mode === 'light') {
    const solid = ramp[600];
    const solidHover = ramp[700];
    const solidActive = ramp[800];
    const onSolid = pickReadable(solid, [WHITE, INK]);
    return {
      [`--lui-${prefix}`]: formatOklch(solid),
      [`--lui-${prefix}-hover`]: formatOklch(solidHover),
      [`--lui-${prefix}-active`]: formatOklch(solidActive),
      [`--lui-on-${prefix}`]: formatOklch(onSolid),
      [`--lui-${prefix}-subtle`]: formatOklch(ramp[50]),
      [`--lui-${prefix}-subtle-hover`]: formatOklch(ramp[100]),
      [`--lui-${prefix}-border`]: formatOklch(ramp[300]),
      [`--lui-${prefix}-text`]: formatOklch(ramp[800]),
    };
  }
  const solid = ramp[500];
  const solidHover = ramp[400];
  const solidActive = ramp[300];
  const onSolid = pickReadable(solid, [WHITE, INK]);
  return {
    [`--lui-${prefix}`]: formatOklch(solid),
    [`--lui-${prefix}-hover`]: formatOklch(solidHover),
    [`--lui-${prefix}-active`]: formatOklch(solidActive),
    [`--lui-on-${prefix}`]: formatOklch(onSolid),
    [`--lui-${prefix}-subtle`]: formatOklch({ ...ramp[950], l: 0.22 }),
    [`--lui-${prefix}-subtle-hover`]: formatOklch({ ...ramp[900], l: 0.27 }),
    [`--lui-${prefix}-border`]: formatOklch(ramp[700]),
    [`--lui-${prefix}-text`]: formatOklch(ramp[300]),
  };
}

export function buildLightTheme(
  accentRamp: Ramp = palettes.teal,
  n: NeutralRamp = neutral,
): ThemeSpec {
  const accent = accentRamp[600];
  const onAccent = pickReadable(accent, [WHITE, INK]);
  return {
    name: 'light',
    colorScheme: 'light',
    tokens: {
      '--lui-bg': formatOklch(n[25]),
      '--lui-bg-subtle': formatOklch(n[50]),
      '--lui-surface': formatOklch(n[0]),
      '--lui-surface-subtle': formatOklch(n[50]),
      '--lui-surface-hover': formatOklch(n[100]),
      '--lui-surface-active': formatOklch(n[150]),
      '--lui-surface-elevated': formatOklch(n[0]),
      '--lui-surface-overlay': formatOklch(n[0]),
      '--lui-backdrop': 'oklch(15% 0.01 225 / 0.42)',

      '--lui-text-primary': formatOklch(n[950]),
      '--lui-text-secondary': formatOklch(n[700]),
      '--lui-text-muted': formatOklch(n[600]),
      '--lui-text-disabled': formatOklch(n[400]),

      '--lui-border': formatOklch(n[200]),
      '--lui-border-strong': formatOklch(n[300]),
      '--lui-border-subtle': formatOklch(n[150]),
      '--lui-border-focus': formatOklch(accentRamp[600]),

      '--lui-accent': formatOklch(accent),
      '--lui-accent-hover': formatOklch(accentRamp[700]),
      '--lui-accent-active': formatOklch(accentRamp[800]),
      '--lui-on-accent': formatOklch(onAccent),
      '--lui-accent-subtle': formatOklch(accentRamp[50]),
      '--lui-accent-subtle-hover': formatOklch(accentRamp[100]),
      '--lui-accent-border': formatOklch(accentRamp[300]),
      '--lui-accent-text': formatOklch(accentRamp[800]),

      '--lui-focus-ring-color': formatOklch(accentRamp[600]),
      '--lui-disabled-bg': formatOklch(n[100]),
      '--lui-disabled-border': formatOklch(n[200]),
      '--lui-disabled-text': formatOklch(n[500]),

      '--lui-shadow-xs': '0 1px 2px oklch(15% 0.01 225 / 0.05)',
      '--lui-shadow-sm': '0 1px 3px oklch(15% 0.01 225 / 0.08), 0 1px 2px oklch(15% 0.01 225 / 0.04)',
      '--lui-shadow-md': '0 4px 12px oklch(15% 0.01 225 / 0.08), 0 1px 3px oklch(15% 0.01 225 / 0.05)',
      '--lui-shadow-lg': '0 12px 28px oklch(15% 0.01 225 / 0.12), 0 2px 6px oklch(15% 0.01 225 / 0.06)',

      ...buildIntentTokens('success', palettes.green, 'light'),
      ...buildIntentTokens('warning', palettes.amber, 'light'),
      ...buildIntentTokens('danger', palettes.red, 'light'),
      ...buildIntentTokens('info', palettes.blue, 'light'),
    },
  };
}

export function buildDarkTheme(
  accentRamp: Ramp = palettes.teal,
  n: NeutralRamp = neutral,
): ThemeSpec {
  const accent = accentRamp[500];
  const onAccent = pickReadable(accent, [WHITE, INK]);
  return {
    name: 'dark',
    colorScheme: 'dark',
    tokens: {
      '--lui-bg': formatOklch(n[975]),
      '--lui-bg-subtle': formatOklch(n[950]),
      '--lui-surface': formatOklch(n[925]),
      '--lui-surface-subtle': formatOklch(n[950]),
      '--lui-surface-hover': formatOklch(n[900]),
      '--lui-surface-active': formatOklch(n[850]),
      '--lui-surface-elevated': formatOklch(n[900]),
      '--lui-surface-overlay': formatOklch(n[900]),
      '--lui-backdrop': 'oklch(5% 0.005 225 / 0.65)',

      '--lui-text-primary': formatOklch(n[25]),
      '--lui-text-secondary': formatOklch(n[300]),
      '--lui-text-muted': formatOklch(n[400]),
      '--lui-text-disabled': formatOklch(n[550]),

      '--lui-border': formatOklch(n[800]),
      '--lui-border-strong': formatOklch(n[700]),
      '--lui-border-subtle': formatOklch(n[850]),
      '--lui-border-focus': formatOklch(accentRamp[400]),

      '--lui-accent': formatOklch(accent),
      '--lui-accent-hover': formatOklch(accentRamp[400]),
      '--lui-accent-active': formatOklch(accentRamp[300]),
      '--lui-on-accent': formatOklch(onAccent),
      '--lui-accent-subtle': formatOklch({ ...accentRamp[950], l: 0.23 }),
      '--lui-accent-subtle-hover': formatOklch({ ...accentRamp[900], l: 0.28 }),
      '--lui-accent-border': formatOklch(accentRamp[700]),
      '--lui-accent-text': formatOklch(accentRamp[300]),

      '--lui-focus-ring-color': formatOklch(accentRamp[400]),
      '--lui-disabled-bg': formatOklch(n[900]),
      '--lui-disabled-border': formatOklch(n[850]),
      '--lui-disabled-text': formatOklch(n[550]),

      '--lui-shadow-xs': '0 1px 2px oklch(0% 0 0 / 0.3)',
      '--lui-shadow-sm': '0 1px 3px oklch(0% 0 0 / 0.4), 0 1px 2px oklch(0% 0 0 / 0.28)',
      '--lui-shadow-md': '0 6px 16px oklch(0% 0 0 / 0.45), 0 2px 4px oklch(0% 0 0 / 0.3)',
      '--lui-shadow-lg': '0 16px 36px oklch(0% 0 0 / 0.55), 0 4px 10px oklch(0% 0 0 / 0.35)',

      ...buildIntentTokens('success', palettes.green, 'dark'),
      ...buildIntentTokens('warning', palettes.amber, 'dark'),
      ...buildIntentTokens('danger', palettes.red, 'dark'),
      ...buildIntentTokens('info', palettes.blue, 'dark'),
    },
  };
}

export function buildOledTheme(accentRamp: Ramp = palettes.teal): ThemeSpec {
  const base = buildDarkTheme(accentRamp, neutral);
  return {
    name: 'oled',
    colorScheme: 'dark',
    tokens: {
      ...base.tokens,
      '--lui-bg': formatOklch(neutral[1000]),
      '--lui-bg-subtle': 'oklch(11% 0.004 225)',
      '--lui-surface': 'oklch(13% 0.005 225)',
      '--lui-surface-subtle': 'oklch(10% 0.004 225)',
      '--lui-surface-hover': 'oklch(18% 0.006 225)',
      '--lui-surface-active': 'oklch(22% 0.007 225)',
      '--lui-surface-elevated': 'oklch(16% 0.006 225)',
      '--lui-surface-overlay': 'oklch(16% 0.006 225)',
      '--lui-border': 'oklch(28% 0.008 225)',
      '--lui-border-strong': 'oklch(38% 0.01 225)',
      '--lui-border-subtle': 'oklch(21% 0.006 225)',
      '--lui-disabled-bg': 'oklch(14% 0.004 225)',
      '--lui-disabled-border': 'oklch(22% 0.006 225)',
    },
  };
}

/**
 * Custom example theme ("Warm Slate & Indigo") demonstrating that changing
 * only tokens (surfaces, accent, radii, typography) gives a completely distinct
 * product personality without touching component CSS.
 */
export function buildCustomTheme(): ThemeSpec {
  const warmNeutral = createNeutralRamp(65, 0.012);
  const indigo = createRamp('oklch(0.52 0.17 268)');
  const base = buildLightTheme(indigo, warmNeutral);
  return {
    name: 'custom',
    colorScheme: 'light',
    tokens: {
      ...base.tokens,
      '--lui-radius-sm': '0.1875rem',
      '--lui-radius-md': '0.25rem',
      '--lui-radius-lg': '0.375rem',
      '--lui-bg': formatOklch(warmNeutral[50]),
      '--lui-surface': formatOklch(warmNeutral[0]),
      '--lui-surface-subtle': formatOklch(warmNeutral[100]),
    },
  };
}

export const THEMES: Record<ThemeName, ThemeSpec> = {
  light: buildLightTheme(),
  dark: buildDarkTheme(),
  oled: buildOledTheme(),
  custom: buildCustomTheme(),
};
