/**
 * Primitive colour palettes (token level 1).
 *
 * Ramps are generated from a single OKLCH seed with fixed lightness targets so
 * every hue has comparable steps: step 600 of any hue has roughly the same
 * perceived weight as step 600 of any other hue. This is what lets semantic
 * mappings (level 2) be hue-agnostic and lets custom accents be generated at
 * runtime with the same rules (see `theme-utils.ts`).
 */
import { formatOklch, parseColor, type Oklch } from './color.js';

export const RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type RampStep = (typeof RAMP_STEPS)[number];

/** Lightness targets per step (OKLCH L). */
const RAMP_LIGHTNESS: Record<RampStep, number> = {
  50: 0.975,
  100: 0.948,
  200: 0.9,
  300: 0.83,
  400: 0.745,
  500: 0.64,
  600: 0.53,
  700: 0.46,
  800: 0.385,
  900: 0.31,
  950: 0.25,
};

/** Chroma multiplier per step, relative to the seed chroma. */
const RAMP_CHROMA: Record<RampStep, number> = {
  50: 0.14,
  100: 0.24,
  200: 0.45,
  300: 0.68,
  400: 0.88,
  500: 1,
  600: 1,
  700: 0.92,
  800: 0.8,
  900: 0.62,
  950: 0.48,
};

export type Ramp = Record<RampStep, Oklch>;

/** Generates an 11-step ramp from any CSS colour (hex or oklch). */
export function createRamp(seed: string | Oklch): Ramp {
  const base = typeof seed === 'string' ? parseColor(seed) : seed;
  const ramp = {} as Ramp;
  for (const step of RAMP_STEPS) {
    ramp[step] = { l: RAMP_LIGHTNESS[step], c: base.c * RAMP_CHROMA[step], h: base.h };
  }
  return ramp;
}

export const NEUTRAL_STEPS = [
  0, 25, 50, 100, 150, 200, 300, 400, 500, 550, 600, 700, 800, 850, 900, 925, 950, 975, 1000,
] as const;
export type NeutralStep = (typeof NEUTRAL_STEPS)[number];

const NEUTRAL_LIGHTNESS: Record<NeutralStep, number> = {
  0: 1,
  25: 0.985,
  50: 0.968,
  100: 0.943,
  150: 0.918,
  200: 0.886,
  300: 0.82,
  400: 0.7,
  500: 0.6,
  550: 0.575,
  600: 0.49,
  700: 0.41,
  800: 0.33,
  850: 0.28,
  900: 0.245,
  925: 0.215,
  950: 0.185,
  975: 0.155,
  1000: 0,
};

export type NeutralRamp = Record<NeutralStep, Oklch>;

/** Neutral ramp: a barely tinted grey. `chroma` above ~0.02 stops reading as neutral. */
export function createNeutralRamp(hue: number, chroma: number): NeutralRamp {
  const ramp = {} as NeutralRamp;
  for (const step of NEUTRAL_STEPS) {
    const l = NEUTRAL_LIGHTNESS[step];
    // Fade the tint out at the extremes so white is white and black is black.
    const edge = step === 0 || step === 1000 ? 0 : Math.min(1, 4 * l * (1 - l) + 0.25);
    ramp[step] = { l, c: chroma * edge, h: hue };
  }
  return ramp;
}

/** Seeds of the built-in palettes. */
export const PALETTE_SEEDS = {
  /** LambdaUI's default accent: a deep petrol teal. */
  teal: 'oklch(0.55 0.1 203)',
  violet: 'oklch(0.55 0.19 292)',
  blue: 'oklch(0.55 0.16 255)',
  green: 'oklch(0.55 0.13 152)',
  amber: 'oklch(0.7 0.15 72)',
  red: 'oklch(0.55 0.19 25)',
} as const;

export type PaletteName = keyof typeof PALETTE_SEEDS;

export const NEUTRAL_SEED = { hue: 225, chroma: 0.011 } as const;

export const palettes: Record<PaletteName, Ramp> = Object.fromEntries(
  Object.entries(PALETTE_SEEDS).map(([name, seed]) => [name, createRamp(seed)]),
) as Record<PaletteName, Ramp>;

export const neutral: NeutralRamp = createNeutralRamp(NEUTRAL_SEED.hue, NEUTRAL_SEED.chroma);

/** CSS custom property name of a primitive colour. */
export const paletteVar = (name: PaletteName | 'neutral', step: number): string =>
  `--lui-palette-${name}-${step}`;

/** All primitive colour tokens as `[name, cssValue]`. */
export function primitiveColorEntries(): Array<[string, string]> {
  const entries: Array<[string, string]> = [];
  for (const step of NEUTRAL_STEPS) entries.push([paletteVar('neutral', step), formatOklch(neutral[step])]);
  for (const name of Object.keys(palettes) as PaletteName[]) {
    for (const step of RAMP_STEPS) entries.push([paletteVar(name, step), formatOklch(palettes[name][step])]);
  }
  return entries;
}
