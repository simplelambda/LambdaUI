import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import type { BadgeTone } from '../badge/index.js';
import '../card/lui-card.js';
import '../text/lui-text.js';
import '../badge/lui-badge.js';

export class LuiMetricCard extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; min-width: 0; }
      .stack { display: flex; flex-direction: column; gap: var(--lui-space-2); }
      .top { display: flex; align-items: center; justify-content: space-between; gap: var(--lui-space-2); }
      .val-row { display: flex; align-items: baseline; gap: var(--lui-space-2); flex-wrap: wrap; }
      .kpi {
        font-size: var(--lui-text-2xl);
        font-weight: var(--lui-font-weight-semibold);
        line-height: var(--lui-leading-tight);
        letter-spacing: var(--lui-tracking-tight);
        font-variant-numeric: tabular-nums;
        color: var(--lui-text-primary);
      }
    `,
  ];

  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) delta = '';
  @property({ type: String, reflect: true }) tone: BadgeTone = 'neutral';
  @property({ type: String, reflect: true }) caption = '';

  override render() {
    return html`
      <lui-card exportparts="base: card">
        <div class="stack">
          <div class="top">
            <lui-text size="sm" tone="secondary" weight="medium">${this.label}</lui-text>
            <slot name="icon"></slot>
          </div>
          <div class="val-row">
            <span part="value" class="kpi">${this.value}</span>
            ${this.delta ? html`<lui-badge tone=${this.tone} size="sm">${this.delta}</lui-badge>` : nothing}
          </div>
          ${this.caption ? html`<lui-text size="xs" tone="muted">${this.caption}</lui-text>` : nothing}
        </div>
      </lui-card>
    `;
  }
}

registerElement('lui-metric-card', LuiMetricCard);
declare global { interface HTMLElementTagNameMap { 'lui-metric-card': LuiMetricCard; } }
