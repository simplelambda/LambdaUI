import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiSurface extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .base {
        background: var(--lui-surface);
        color: var(--lui-text-primary);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
        padding: var(--lui-surface-padding);
      }
      :host([variant='subtle']) .base {
        background: var(--lui-surface-subtle);
      }
      :host([variant='elevated']) .base {
        background: var(--lui-surface-elevated);
        box-shadow: var(--lui-shadow-sm);
      }
      :host([padding='none']) .base { padding: 0; }
      :host([padding='sm']) .base { padding: var(--lui-space-3); }
      :host([padding='lg']) .base { padding: var(--lui-space-6); }
    `,
  ];

  @property({ type: String, reflect: true }) variant: 'default' | 'subtle' | 'elevated' = 'default';
  @property({ type: String, reflect: true }) padding: 'none' | 'sm' | 'md' | 'lg' = 'md';

  override render() {
    return html`<div part="base" class="base"><slot></slot></div>`;
  }
}

registerElement('lui-surface', LuiSurface);
declare global { interface HTMLElementTagNameMap { 'lui-surface': LuiSurface; } }
