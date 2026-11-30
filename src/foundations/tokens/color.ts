/**
 * Minimal, dependency-free colour math used by the token generator and by the
 * runtime theme helpers (`@simplelambda/lambdaui/theme`).
 *
 * Only what LambdaUI needs: OKLCH ⇄ sRGB conversion, gamut clamping and WCAG 2.x
 * contrast. Formulas follow CSS Color 4 (https://www.w3.org/TR/css-color-4/).
 */

export interface Oklch {
  /** Perceptual lightness, 0–1. */
  l: number;
  /** Chroma, 0–~0.37. */
  c: number;
  /** Hue angle in degrees. */
  h: number;
}

export type Rgb = [r: number, g: number, b: number];

const toLinear = (v: number): number =>
  v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const fromLinear = (v: number): number =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;

/** Converts OKLCH to *unclamped* sRGB (0–1 per channel). */
export function oklchToRgb({ l, c, h }: Oklch): Rgb {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3;
  const M = m_ ** 3;
  const S = s_ ** 3;
  return [
    fromLinear(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S),
    fromLinear(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S),
    fromLinear(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S),
  ];
}

/** Converts sRGB (0–1 per channel) to OKLCH. */
export function rgbToOklch([r, g, b]: Rgb): Oklch {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.sqrt(A * A + B * B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 1e-4 ? 0 : h };
}

const inGamut = (rgb: Rgb): boolean => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/**
 * Reduces chroma until the colour fits in sRGB (keeps lightness and hue), so
 * every generated token renders identically in sRGB-only engines.
 */
export function clampToSrgb(color: Oklch): Oklch {
  if (inGamut(oklchToRgb(color))) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToRgb({ ...color, c: mid }))) lo = mid;
    else hi = mid;
  }
  return { ...color, c: lo };
}

/** Parses `#rgb`, `#rrggbb` or `oklch(L C H)` (L as 0–1 or %). */
export function parseColor(input: string): Oklch {
  const value = input.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value);
  if (hex) {
    let digits = hex[1] ?? '';
    if (digits.length === 3) digits = [...digits].map((d) => d + d).join('');
    const n = Number.parseInt(digits, 16);
    return rgbToOklch([((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]);
  }
  const ok = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.%]+\s*)?\)$/.exec(value);
  if (ok) {
    const l = Number(ok[1]) / (ok[2] === '%' ? 100 : 1);
    return { l, c: Number(ok[3]), h: Number(ok[4]) };
  }
  throw new Error(`LambdaUI: unsupported colour "${input}". Use #rrggbb or oklch(L C H).`);
}

const round = (n: number, digits: number): number => Number(n.toFixed(digits));

/** Serialises to a CSS `oklch()` string, clamped to sRGB. */
export function formatOklch(color: Oklch, alpha?: number): string {
  const c = clampToSrgb(color);
  const a = alpha === undefined || alpha >= 1 ? '' : ` / ${round(alpha, 3)}`;
  return `oklch(${round(c.l * 100, 2)}% ${round(c.c, 4)} ${round(c.h, 2)}${a})`;
}

/** Serialises to `#rrggbb`, clamped to sRGB. */
export function formatHex(color: Oklch): string {
  const rgb = oklchToRgb(clampToSrgb(color));
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round(Math.min(1, Math.max(0, v)) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(color: Oklch): number {
  const [r, g, b] = oklchToRgb(clampToSrgb(color)).map((v) =>
    toLinear(Math.min(1, Math.max(0, v))),
  ) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two colours (1–21). */
export function contrastRatio(a: Oklch, b: Oklch): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Picks whichever of `candidates` has the highest contrast against `background`.
 * Used to choose the text colour on accent fills instead of assuming white.
 */
export function pickReadable(background: Oklch, candidates: readonly Oklch[]): Oklch {
  let best = candidates[0];
  let bestRatio = -1;
  for (const candidate of candidates) {
    const ratio = contrastRatio(background, candidate);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      best = candidate;
    }
  }
  if (!best) throw new Error('LambdaUI: pickReadable needs at least one candidate.');
  return best;
}

/** Adjusts lightness until `color` reaches `ratio` against `against` (or limits). */
export function ensureContrast(color: Oklch, against: Oklch, ratio: number): Oklch {
  if (contrastRatio(color, against) >= ratio) return color;
  const darken = relativeLuminance(against) > 0.18;
  let current = { ...color };
  for (let i = 0; i < 100 && contrastRatio(current, against) < ratio; i++) {
    current = { ...current, l: Math.min(1, Math.max(0, current.l + (darken ? -0.01 : 0.01))) };
  }
  return current;
}
