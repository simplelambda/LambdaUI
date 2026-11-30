import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type BadgeVariant = 'subtle' | 'solid' | 'outline';
export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize = 'sm' | 'md';

export class LuiBadge extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
        --_bg: var(--lui-surface-subtle);
        --_fg: var(--lui-text-secondary);
        --_border: var(--lui-border);
      }
      :host([tone='accent']) {
        --_bg: var(--lui-accent-subtle);
        --_fg: var(--lui-accent-text);
        --_border: var(--lui-accent-border);
      }
      :host([tone='success']) {
        --_bg: var(--lui-success-subtle);
        --_fg: var(--lui-success-text);
        --_border: var(--lui-success-border);
      }
      :host([tone='warning']) {
        --_bg: var(--lui-warning-subtle);
        --_fg: var(--lui-warning-text);
        --_border: var(--lui-warning-border);
      }
      :host([tone='danger']) {
        --_bg: var(--lui-danger-subtle);
        --_fg: var(--lui-danger-text);
        --_border: var(--lui-danger-border);
      }
      :host([tone='info']) {
        --_bg: var(--lui-info-subtle);
        --_fg: var(--lui-info-text);
        --_border: var(--lui-info-border);
      }
      :host([variant='solid'][tone='neutral']) {
        --_bg: var(--lui-text-primary);
        --_fg: var(--lui-surface);
        --_border: transparent;
      }
      :host([variant='solid'][tone='accent']) {
        --_bg: var(--lui-accent);
        --_fg: var(--lui-on-accent);
        --_border: transparent;
      }
      :host([variant='solid'][tone='success']) {
        --_bg: var(--lui-success);
        --_fg: var(--lui-on-success);
        --_border: transparent;
      }
      :host([variant='solid'][tone='warning']) {
        --_bg: var(--lui-warning);
        --_fg: var(--lui-on-warning);
        --_border: transparent;
      }
      :host([variant='solid'][tone='danger']) {
        --_bg: var(--lui-danger);
        --_fg: var(--lui-on-danger);
        --_border: transparent;
      }
      :host([variant='solid'][tone='info']) {
        --_bg: var(--lui-info);
        --_fg: var(--lui-on-info);
        --_border: transparent;
      }
      :host([variant='outline']) {
        --_bg: transparent;
      }
      span {
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-1);
        padding: 0.125rem var(--lui-space-2);
        border: 1px solid var(--_border);
        border-radius: var(--lui-radius-full);
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-medium);
        line-height: 1.3;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      :host([size='sm']) span {
        padding: 0.0625rem var(--lui-space-1-5);
        font-size: 0.6875rem;
      }
    `,
  ];

  @property({ type: String, reflect: true })
  variant: BadgeVariant = 'subtle';

  @property({ type: String, reflect: true })
  tone: BadgeTone = 'neutral';

  @property({ type: String, reflect: true })
  size: BadgeSize = 'md';

  override render() {
    return html`<span part="base"><slot></slot></span>`;
  }
}

registerElement('lui-badge', LuiBadge);

declare global {
  interface HTMLElementTagNameMap {
    'lui-badge': LuiBadge;
  }
}
