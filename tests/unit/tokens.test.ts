import { describe, expect, it } from 'vitest';
import { contrastRatio, parseColor } from '../../src/foundations/tokens/color.js';
import { THEMES } from '../../src/foundations/tokens/themes.js';
import { createAccentTokens } from '../../src/foundations/tokens/theme-utils.js';

describe('Design System Tokens & Contrast (WCAG 2.2 AA)', () => {
  for (const [name, spec] of Object.entries(THEMES)) {
    describe(`theme: ${name}`, () => {
      const t = spec.tokens;

      it('maintains >= 4.5:1 contrast for primary, secondary, and muted text on surface and bg', () => {
        const bg = parseColor(t['--lui-bg']!);
        const surface = parseColor(t['--lui-surface']!);
        const primary = parseColor(t['--lui-text-primary']!);
        const secondary = parseColor(t['--lui-text-secondary']!);
        const muted = parseColor(t['--lui-text-muted']!);

        expect(contrastRatio(primary, bg)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(primary, surface)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(secondary, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(muted, surface)).toBeGreaterThanOrEqual(4.5);
      });

      it('maintains >= 4.5:1 contrast for on-accent and semantic solid fills', () => {
        for (const intent of ['accent', 'success', 'warning', 'danger', 'info'] as const) {
          const fill = parseColor(t[`--lui-${intent}`]!);
          const onFill = parseColor(t[`--lui-on-${intent}`]!);
          expect(
            contrastRatio(onFill, fill),
            `${name}:${intent} on-${intent}`,
          ).toBeGreaterThanOrEqual(4.5);

          const subtleBg = parseColor(t[`--lui-${intent}-subtle`]!);
          const subtleText = parseColor(t[`--lui-${intent}-text`]!);
          expect(
            contrastRatio(subtleText, subtleBg),
            `${name}:${intent}-text on ${intent}-subtle`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }

  it('automatically picks dark ink on bright yellow accents instead of assuming white', () => {
    const yellowLight = createAccentTokens('#facc15', 'light');
    const fill = parseColor(yellowLight['--lui-accent']!);
    const onAccent = parseColor(yellowLight['--lui-on-accent']!);
    expect(contrastRatio(onAccent, fill)).toBeGreaterThanOrEqual(4.5);
  });
});
