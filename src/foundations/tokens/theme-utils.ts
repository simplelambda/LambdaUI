/**
 * Runtime theme utilities (`@simplelambda/lambdaui/theme`).
 *
 * Allows applications to switch themes, densities, or custom accent colours
 * globally (`document.documentElement`) or scoped to any subtree so multiple
 * themes can coexist on the same page without duplicating component CSS.
 *
 * LambdaUI deliberately does NOT persist preferences to localStorage; the host
 * application owns persistence.
 */
import { formatOklch, parseColor, pickReadable, type Oklch } from './color.js';
import { createRamp } from './palette.js';

export type LuiTheme = 'light' | 'dark' | 'oled' | 'custom' | 'system';
export type LuiDensity = 'compact' | 'comfortable' | 'spacious';
export type LuiMotion = 'default' | 'reduced' | 'none';

const WHITE: Oklch = { l: 0.995, c: 0, h: 0 };
const INK: Oklch = { l: 0.16, c: 0.01, h: 225 };

/**
 * Generates semantic accent CSS custom properties from any `#rrggbb` or
 * `oklch(...)` colour, automatically computing an accessible `--lui-on-accent`
 * foreground colour.
 */
export function createAccentTokens(
  seedColor: string,
  scheme: 'light' | 'dark' = 'light',
): Record<string, string> {
  const ramp = createRamp(parseColor(seedColor));
  if (scheme === 'light') {
    const solid = ramp[600];
    return {
      '--lui-accent': formatOklch(solid),
      '--lui-accent-hover': formatOklch(ramp[700]),
      '--lui-accent-active': formatOklch(ramp[800]),
      '--lui-on-accent': formatOklch(pickReadable(solid, [WHITE, INK])),
      '--lui-accent-subtle': formatOklch(ramp[50]),
      '--lui-accent-subtle-hover': formatOklch(ramp[100]),
      '--lui-accent-border': formatOklch(ramp[300]),
      '--lui-accent-text': formatOklch(ramp[800]),
      '--lui-border-focus': formatOklch(ramp[600]),
      '--lui-focus-ring-color': formatOklch(ramp[600]),
    };
  }
  const solid = ramp[500];
  return {
    '--lui-accent': formatOklch(solid),
    '--lui-accent-hover': formatOklch(ramp[400]),
    '--lui-accent-active': formatOklch(ramp[300]),
    '--lui-on-accent': formatOklch(pickReadable(solid, [WHITE, INK])),
    '--lui-accent-subtle': formatOklch({ ...ramp[950], l: 0.23 }),
    '--lui-accent-subtle-hover': formatOklch({ ...ramp[900], l: 0.28 }),
    '--lui-accent-border': formatOklch(ramp[700]),
    '--lui-accent-text': formatOklch(ramp[300]),
    '--lui-border-focus': formatOklch(ramp[400]),
    '--lui-focus-ring-color': formatOklch(ramp[400]),
  };
}

/** Sets the active theme on `target` (defaults to `document.documentElement`). */
export function setTheme(
  theme: LuiTheme,
  target: HTMLElement = document.documentElement,
): void {
  target.setAttribute('data-lui-theme', theme);
}

/** Sets the active density on `target` (defaults to `document.documentElement`). */
export function setDensity(
  density: LuiDensity,
  target: HTMLElement = document.documentElement,
): void {
  target.setAttribute('data-lui-density', density);
}

/** Sets declarative motion preference on `target` (works in nested theme scopes too). */
export function setMotion(
  motion: LuiMotion,
  target: HTMLElement = document.documentElement,
): void {
  if (motion === 'default') {
    target.removeAttribute('data-lui-motion');
  } else {
    target.setAttribute('data-lui-motion', motion);
  }
}

/** Applies a custom accent seed colour to `target`, computing readable foregrounds. */
export function applyAccent(
  seedColor: string,
  options: { target?: HTMLElement; scheme?: 'light' | 'dark' } = {},
): void {
  const target = options.target ?? document.documentElement;
  const themeAttr = target.getAttribute('data-lui-theme');
  const scheme =
    options.scheme ??
    (themeAttr === 'dark' || themeAttr === 'oled' ? 'dark' : 'light');
  const tokens = createAccentTokens(seedColor, scheme);
  for (const [prop, val] of Object.entries(tokens)) {
    target.style.setProperty(prop, val);
  }
}

/** Clears runtime accent overrides from `target`. */
export function clearAccent(target: HTMLElement = document.documentElement): void {
  for (const key of Object.keys(createAccentTokens('#0d7680'))) {
    target.style.removeProperty(key);
  }
}
