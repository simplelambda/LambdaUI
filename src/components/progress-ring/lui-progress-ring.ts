import { css, html, svg, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type ProgressRingTone = 'primary' | 'success' | 'warning' | 'danger';

export class LuiProgressRing extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        --_ring-color: var(--lui-accent);
      }
      :host([tone='success']) { --_ring-color: var(--lui-success); }
      :host([tone='warning']) { --_ring-color: var(--lui-warning); }
      :host([tone='danger']) { --_ring-color: var(--lui-danger); }
      .wrap {
        position: relative;
        display: inline-grid;
        place-items: center;
      }
      svg {
        display: block;
        transform: rotate(-90deg);
      }
      .track {
        fill: none;
        stroke: var(--lui-border);
      }
      .fill {
        fill: none;
        stroke: var(--_ring-color);
        stroke-linecap: round;
        transition: stroke-dashoffset var(--lui-duration-overlay) var(--lui-ease-standard);
      }
      .val {
        position: absolute;
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-semibold);
        font-variant-numeric: tabular-nums;
        color: var(--lui-text-primary);
      }
    `,
  ];

  @property({ type: Number, reflect: true }) value = 0;
  @property({ type: Number, reflect: true }) max = 100;
  @property({ type: Number, reflect: true }) size = 48;
  @property({ type: String, reflect: true }) tone: ProgressRingTone = 'primary';
  @property({ type: String, reflect: true }) label = 'Progress';
  @property({ type: Boolean, reflect: true, attribute: 'show-value' }) showValue = false;

  override render() {
    const safeMax = this.max > 0 ? this.max : 100;
    const pct = Math.max(0, Math.min(1, this.value / safeMax));
    const dim = Math.max(24, this.size);
    const stroke = Math.max(3, Math.round(dim * 0.1));
    const r = (dim - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - pct);

    return html`
      <div
        part="base"
        class="wrap"
        role="progressbar"
        aria-label=${this.label}
        aria-valuemin="0"
        aria-valuemax=${safeMax}
        aria-valuenow=${Math.round(this.value)}
      >
        <svg width=${dim} height=${dim} viewBox="0 0 ${dim} ${dim}" aria-hidden="true">
          ${svg`<circle class="track" cx=${dim / 2} cy=${dim / 2} r=${r} stroke-width=${stroke} />`}
          ${svg`<circle class="fill" cx=${dim / 2} cy=${dim / 2} r=${r} stroke-width=${stroke} stroke-dasharray=${c} stroke-dashoffset=${offset} />`}
        </svg>
        ${this.showValue ? html`<span class="val">${Math.round(pct * 100)}%</span>` : nothing}
      </div>
    `;
  }
}

registerElement('lui-progress-ring', LuiProgressRing);
declare global { interface HTMLElementTagNameMap { 'lui-progress-ring': LuiProgressRing; } }
