import { css } from 'lit';
import { focusRingMixin } from '../../core/index.js';

export type ActionVariant = 'solid' | 'outline' | 'ghost' | 'link';
export type ActionTone = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';
export type ActionSize = 'sm' | 'md' | 'lg';

/**
 * Shared CSS foundations for the LambdaUI action button family:
 * `lui-button`, `lui-icon-button`, `lui-toggle-button`, and `lui-cycle-button`.
 *
 * Centralises variant × tone mappings, control heights, focus ring, disabled
 * state, and zero-layout-shift loading overlay so every action control stays
 * visually and dimensionally consistent across themes and densities.
 */
export const actionButtonStyles = css`
  :host {
    display: inline-flex;
    max-width: 100%;
    vertical-align: middle;
    --_bg: var(--lui-accent);
    --_bg-hover: var(--lui-accent-hover);
    --_bg-active: var(--lui-accent-active);
    --_fg: var(--lui-on-accent);
    --_border: transparent;
    --_height: var(--lui-control-height-md);
    --_px: var(--lui-control-px-md);
    --_font-size: var(--lui-text-sm);
    --_radius: var(--lui-button-radius, var(--lui-radius-md));
  }

  :host([size='sm']) {
    --_height: var(--lui-control-height-sm);
    --_px: var(--lui-control-px-sm);
    --_font-size: var(--lui-text-xs);
  }
  :host([size='lg']) {
    --_height: var(--lui-control-height-lg);
    --_px: var(--lui-control-px-lg);
    --_font-size: var(--lui-text-md);
  }

  /* Solid tones (default variant) */
  :host([tone='neutral']) {
    --_bg: var(--lui-surface);
    --_bg-hover: var(--lui-surface-hover);
    --_bg-active: var(--lui-surface-active);
    --_fg: var(--lui-text-primary);
    --_border: var(--lui-border-strong);
  }
  :host([tone='success']) {
    --_bg: var(--lui-success);
    --_bg-hover: var(--lui-success-hover);
    --_bg-active: var(--lui-success-active);
    --_fg: var(--lui-on-success);
    --_border: transparent;
  }
  :host([tone='warning']) {
    --_bg: var(--lui-warning);
    --_bg-hover: var(--lui-warning-hover);
    --_bg-active: var(--lui-warning-active);
    --_fg: var(--lui-on-warning);
    --_border: transparent;
  }
  :host([tone='danger']) {
    --_bg: var(--lui-danger);
    --_bg-hover: var(--lui-danger-hover);
    --_bg-active: var(--lui-danger-active);
    --_fg: var(--lui-on-danger);
    --_border: transparent;
  }

  /* Outline variant across all tones */
  :host([variant='outline']) {
    --_bg: transparent;
    --_bg-hover: var(--lui-accent-subtle);
    --_bg-active: var(--lui-accent-subtle-hover);
    --_fg: var(--lui-accent-text);
    --_border: var(--lui-accent-border);
  }
  :host([variant='outline'][tone='neutral']) {
    --_bg-hover: var(--lui-surface-hover);
    --_bg-active: var(--lui-surface-active);
    --_fg: var(--lui-text-primary);
    --_border: var(--lui-border-strong);
  }
  :host([variant='outline'][tone='success']) {
    --_bg-hover: var(--lui-success-subtle);
    --_bg-active: var(--lui-success-subtle-hover);
    --_fg: var(--lui-success-text);
    --_border: var(--lui-success-border);
  }
  :host([variant='outline'][tone='warning']) {
    --_bg-hover: var(--lui-warning-subtle);
    --_bg-active: var(--lui-warning-subtle-hover);
    --_fg: var(--lui-warning-text);
    --_border: var(--lui-warning-border);
  }
  :host([variant='outline'][tone='danger']) {
    --_bg-hover: var(--lui-danger-subtle);
    --_bg-active: var(--lui-danger-subtle-hover);
    --_fg: var(--lui-danger-text);
    --_border: var(--lui-danger-border);
  }

  /* Ghost variant across all tones */
  :host([variant='ghost']) {
    --_bg: transparent;
    --_bg-hover: var(--lui-accent-subtle);
    --_bg-active: var(--lui-accent-subtle-hover);
    --_fg: var(--lui-accent-text);
    --_border: transparent;
  }
  :host([variant='ghost'][tone='neutral']) {
    --_bg-hover: var(--lui-surface-hover);
    --_bg-active: var(--lui-surface-active);
    --_fg: var(--lui-text-primary);
  }
  :host([variant='ghost'][tone='success']) {
    --_bg-hover: var(--lui-success-subtle);
    --_bg-active: var(--lui-success-subtle-hover);
    --_fg: var(--lui-success-text);
  }
  :host([variant='ghost'][tone='warning']) {
    --_bg-hover: var(--lui-warning-subtle);
    --_bg-active: var(--lui-warning-subtle-hover);
    --_fg: var(--lui-warning-text);
  }
  :host([variant='ghost'][tone='danger']) {
    --_bg-hover: var(--lui-danger-subtle);
    --_bg-active: var(--lui-danger-subtle-hover);
    --_fg: var(--lui-danger-text);
  }

  /* Link variant */
  :host([variant='link']) {
    --_bg: transparent;
    --_bg-hover: transparent;
    --_bg-active: transparent;
    --_fg: var(--lui-accent-text);
    --_border: transparent;
    --_px: var(--lui-space-1);
  }
  :host([variant='link'][tone='neutral']) {
    --_fg: var(--lui-text-primary);
  }
  :host([variant='link'][tone='success']) {
    --_fg: var(--lui-success-text);
  }
  :host([variant='link'][tone='warning']) {
    --_fg: var(--lui-warning-text);
  }
  :host([variant='link'][tone='danger']) {
    --_fg: var(--lui-danger-text);
  }

  button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--lui-control-gap);
    min-width: 0;
    height: var(--_height);
    padding-inline: var(--_px);
    margin: 0;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_bg);
    color: var(--_fg);
    font: inherit;
    font-size: var(--_font-size);
    font-weight: var(--lui-font-weight-medium);
    line-height: 1;
    cursor: pointer;
    user-select: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color var(--lui-duration-feedback) var(--lui-ease-standard),
      border-color var(--lui-duration-feedback) var(--lui-ease-standard),
      color var(--lui-duration-feedback) var(--lui-ease-standard),
      transform var(--lui-duration-feedback) var(--lui-ease-standard);
  }

  button:hover:not(:disabled):not([aria-busy='true']) {
    background: var(--_bg-hover);
  }
  button:active:not(:disabled):not([aria-busy='true']) {
    background: var(--_bg-active);
    transform: scale(calc(1 - 0.018 * var(--lui-motion-scale, 1)));
  }
  button:focus-visible {
    ${focusRingMixin}
  }
  button:disabled {
    background: var(--lui-disabled-bg);
    border-color: var(--lui-disabled-border);
    color: var(--lui-disabled-text);
    cursor: not-allowed;
  }
  :host([variant='ghost']) button:disabled,
  :host([variant='link']) button:disabled {
    background: transparent;
    border-color: transparent;
  }

  :host([loading]) .action-content {
    visibility: hidden;
  }
  :host([loading]) button {
    cursor: progress;
  }
  .spinner-overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }
`;
