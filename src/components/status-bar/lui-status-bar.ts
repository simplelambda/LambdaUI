import { css, html } from 'lit';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiStatusBar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      .bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-4);
        min-height: 1.875rem;
        padding: 0 var(--lui-space-3);
        background: var(--lui-surface);
        border-top: 1px solid var(--lui-border);
        color: var(--lui-text-secondary);
        font-size: var(--lui-text-xs);
        font-variant-numeric: tabular-nums;
      }
      .cluster { display: inline-flex; align-items: center; gap: var(--lui-space-3); min-width: 0; }
    `,
  ];

  override render() {
    return html`
      <div part="base" class="bar" role="status">
        <div class="cluster"><slot></slot></div>
        <div class="cluster"><slot name="end"></slot></div>
      </div>
    `;
  }
}

registerElement('lui-status-bar', LuiStatusBar);
declare global { interface HTMLElementTagNameMap { 'lui-status-bar': LuiStatusBar; } }
