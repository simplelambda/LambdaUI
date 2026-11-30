/**
 * Primitive scales (token level 1) for spacing, typography, radii, shadows,
 * control heights, density, motion, layers, and focus indicators.
 *
 * All spacing is derived from a 4px (0.25rem) grid with explicit exceptions
 * (`0.5` = 2px, `1.5` = 6px) for micro-adjustments.
 */

export const SPACING_TOKENS: Record<string, string> = {
  '--lui-space-0': '0',
  '--lui-space-0-5': '0.125rem', // 2px
  '--lui-space-1': '0.25rem', // 4px
  '--lui-space-1-5': '0.375rem', // 6px
  '--lui-space-2': '0.5rem', // 8px
  '--lui-space-3': '0.75rem', // 12px
  '--lui-space-4': '1rem', // 16px
  '--lui-space-5': '1.25rem', // 20px
  '--lui-space-6': '1.5rem', // 24px
  '--lui-space-8': '2rem', // 32px
  '--lui-space-10': '2.5rem', // 40px
  '--lui-space-12': '3rem', // 48px
  '--lui-space-16': '4rem', // 64px
};

export const TYPOGRAPHY_TOKENS: Record<string, string> = {
  '--lui-font-sans':
    "'Atkinson Hyperlegible Next Variable', 'Atkinson Hyperlegible Next', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  '--lui-font-mono':
    "'Atkinson Hyperlegible Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
  '--lui-font-display': 'var(--lui-font-sans)',

  '--lui-text-xs': '0.75rem', // 12px
  '--lui-text-sm': '0.875rem', // 14px
  '--lui-text-md': '0.9375rem', // 15px
  '--lui-text-base': '1rem', // 16px
  '--lui-text-lg': '1.125rem', // 18px
  '--lui-text-xl': '1.25rem', // 20px
  '--lui-text-2xl': '1.5rem', // 24px
  '--lui-text-3xl': '1.875rem', // 30px
  '--lui-text-4xl': '2.25rem', // 36px

  '--lui-font-weight-regular': '400',
  '--lui-font-weight-medium': '500',
  '--lui-font-weight-semibold': '600',
  '--lui-font-weight-bold': '700',

  '--lui-leading-tight': '1.2',
  '--lui-leading-snug': '1.35',
  '--lui-leading-normal': '1.5',
  '--lui-leading-relaxed': '1.65',

  '--lui-tracking-tight': '-0.02em',
  '--lui-tracking-normal': '0',
  '--lui-tracking-wide': '0.02em',
};

export const RADIUS_TOKENS: Record<string, string> = {
  '--lui-radius-none': '0',
  '--lui-radius-xs': '0.1875rem', // 3px
  '--lui-radius-sm': '0.3125rem', // 5px
  '--lui-radius-md': '0.4375rem', // 7px
  '--lui-radius-lg': '0.625rem', // 10px
  '--lui-radius-xl': '0.875rem', // 14px
  '--lui-radius-full': '9999px',
};

export const MOTION_TOKENS: Record<string, string> = {
  '--lui-duration-instant': '0ms',
  '--lui-duration-feedback': '90ms',
  '--lui-duration-fast': '110ms',
  '--lui-duration-state': '150ms',
  '--lui-duration-normal': '170ms',
  '--lui-duration-indicator': '200ms',
  '--lui-duration-overlay': '210ms',
  '--lui-duration-layout': '240ms',
  '--lui-duration-slow': '260ms',
  '--lui-ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
  '--lui-ease-enter': 'cubic-bezier(0, 0, 0.2, 1)',
  '--lui-ease-exit': 'cubic-bezier(0.4, 0, 1, 1)',
  '--lui-ease-indicator': 'cubic-bezier(0.22, 1, 0.36, 1)',
  '--lui-motion-scale': '1',
};

export const LAYER_TOKENS: Record<string, string> = {
  '--lui-z-base': '0',
  '--lui-z-sticky': '100',
  '--lui-z-dropdown': '200',
  '--lui-z-popover': '300',
  '--lui-z-tooltip': '400',
  '--lui-z-dialog': '500',
  '--lui-z-toast': '600',
};

export const FOCUS_TOKENS: Record<string, string> = {
  '--lui-focus-ring-width': '2px',
  '--lui-focus-ring-offset': '2px',
  '--lui-focus-ring-style': 'solid',
};

/**
 * Density tokens adjust control heights and internal padding proportionally
 * without breaking layout alignment or reducing accessible touch/pointer targets
 * below safe thresholds.
 */
export interface DensityDefinition {
  name: 'compact' | 'comfortable' | 'spacious';
  tokens: Record<string, string>;
}

export const DENSITIES: Record<DensityDefinition['name'], DensityDefinition> = {
  compact: {
    name: 'compact',
    tokens: {
      '--lui-density-scale': '0.875',
      '--lui-control-height-sm': '1.75rem', // 28px
      '--lui-control-height-md': '2rem', // 32px
      '--lui-control-height-lg': '2.375rem', // 38px
      '--lui-control-px-sm': '0.5rem',
      '--lui-control-px-md': '0.75rem',
      '--lui-control-px-lg': '1rem',
      '--lui-control-gap': '0.375rem',
      '--lui-surface-padding': '0.75rem',
    },
  },
  comfortable: {
    name: 'comfortable',
    tokens: {
      '--lui-density-scale': '1',
      '--lui-control-height-sm': '2rem', // 32px
      '--lui-control-height-md': '2.25rem', // 36px
      '--lui-control-height-lg': '2.75rem', // 44px
      '--lui-control-px-sm': '0.625rem',
      '--lui-control-px-md': '0.875rem',
      '--lui-control-px-lg': '1.125rem',
      '--lui-control-gap': '0.5rem',
      '--lui-surface-padding': '1rem',
    },
  },
  spacious: {
    name: 'spacious',
    tokens: {
      '--lui-density-scale': '1.125',
      '--lui-control-height-sm': '2.25rem', // 36px
      '--lui-control-height-md': '2.625rem', // 42px
      '--lui-control-height-lg': '3.125rem', // 50px
      '--lui-control-px-sm': '0.75rem',
      '--lui-control-px-md': '1.125rem',
      '--lui-control-px-lg': '1.375rem',
      '--lui-control-gap': '0.625rem',
      '--lui-surface-padding': '1.5rem',
    },
  },
};
