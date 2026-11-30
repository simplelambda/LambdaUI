import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type ProgressSize = 'sm' | 'md' | 'lg';

export class LuiProgressBar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        width: 100%;
        --_h: 0.5rem;
        --_fill: var(--lui-accent);
      }
      :host([size='sm']) { --_h: 0.25rem; }
      :host([size='lg']) { --_h: 0.75rem; }
      :host([tone='success']) { --_fill: var(--lui-success); }
      :host([tone='warning']) { --_fill: var(--lui-warning); }
      :host([tone='danger']) { --_fill: var(--lui-danger); }
      :host([tone='info']) { --_fill: var(--lui-info); }

      .track {
        position: relative;
        width: 100%;
        height: var(--_h);
        overflow: hidden;
        border-radius: var(--lui-radius-full);
        background: var(--lui-surface-active);
      }
      .indicator {
        height: 100%;
        border-radius: var(--lui-radius-full);
        background: var(--_fill);
        transition: width var(--lui-duration-normal) var(--lui-ease-standard);
      }
      .indicator.indeterminate {
        width: 40%;
        animation: lui-indeterminate 1.4s var(--lui-ease-standard) infinite;
      }
      @keyframes lui-indeterminate {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(350%); }
      }
      @media (prefers-reduced-motion: reduce) {
        .indicator.indeterminate {
          animation: none;
          width: 100%;
          opacity: 0.55;
        }
      }
    `,
  ];

  @property({ type: Number }) value = 0;
  @property({ type: Number, reflect: true }) max = 100;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  @property({ type: String, reflect: true }) tone: ProgressTone = 'accent';
  @property({ type: String, reflect: true }) size: ProgressSize = 'md';
  @property({ type: String, reflect: true }) label = 'Progress';

  override render() {
    const safeMax = this.max > 0 ? this.max : 100;
    const clamped = Math.min(safeMax, Math.max(0, this.value));
    const pct = (clamped / safeMax) * 100;

    return html`
      <div
        part="track"
        class="track"
        role="progressbar"
        aria-label=${this.label}
        aria-valuemin="0"
        aria-valuemax=${String(safeMax)}
        aria-valuenow=${this.indeterminate ? nothing : String(clamped)}
      >
        <div
          part="indicator"
          class="indicator ${this.indeterminate ? 'indeterminate' : ''}"
          style=${this.indeterminate ? nothing : `width:${pct}%`}
        ></div>
      </div>
    `;
  }
}

registerElement('lui-progress-bar', LuiProgressBar);

declare global {
  interface HTMLElementTagNameMap {
    'lui-progress-bar': LuiProgressBar;
  }
}
