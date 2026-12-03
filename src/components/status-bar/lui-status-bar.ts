import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { distributionStyles, spacing, type LayoutGap } from '../../core/layout.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiStatusBar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      .bar {
        display: flex;
        align-items: center;
        justify-content: var(--_justify);
        gap: var(--lui-status-bar-gap, var(--_gap));
        min-height: 1.875rem;
        padding: 0 var(--lui-space-3);
        background: var(--lui-surface);
        border-top: 1px solid var(--lui-border);
        color: var(--lui-text-secondary);
        font-size: var(--lui-text-xs);
        font-variant-numeric: tabular-nums;
      }
      :host([wrap]) .bar, :host([wrap]) .cluster { flex-wrap: wrap; }
      :host([variant='plain']) .bar { background: transparent; border: 0; }
      .cluster { display: inline-flex; align-items: center; gap: var(--lui-space-3); min-width: 0; }
    `,
  ];

  @property({ type: String, reflect: true }) justify: keyof typeof distributionStyles = 'between';
  @property({ type: String, reflect: true }) gap: LayoutGap = '4';
  @property({ type: String, reflect: true }) variant: 'default' | 'plain' = 'default';
  @property({ type: Boolean, reflect: true }) wrap = false;

  override render() {
    const justify = Object.hasOwn(distributionStyles, this.justify)
      ? distributionStyles[this.justify] : 'space-between';
    return html`
      <div part="base" class="bar" role="status"
        style=${styleMap({ '--_justify': justify, '--_gap': spacing(this.gap, '4') })}>
        <div part="start" class="cluster"><slot></slot></div>
        <div part="end" class="cluster"><slot name="end"></slot></div>
      </div>
    `;
  }
}

registerElement('lui-status-bar', LuiStatusBar);
declare global { interface HTMLElementTagNameMap { 'lui-status-bar': LuiStatusBar; } }
