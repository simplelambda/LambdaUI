import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { LuiFormControl, registerElement, baseReset, focusRingMixin } from '../../core/index.js';

export class LuiSlider extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      input[type='range'] {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 1.5rem;
        margin: 0;
        background: transparent;
        cursor: pointer;
        touch-action: manipulation;
      }
      input[type='range']:disabled { cursor: not-allowed; opacity: 0.55; }
      input[type='range']:focus-visible { ${focusRingMixin} border-radius: var(--lui-radius-sm); }
      input[type='range']::-webkit-slider-runnable-track {
        height: 0.375rem;
        border-radius: var(--lui-radius-full);
        background: linear-gradient(
          to right,
          var(--lui-accent) 0%,
          var(--lui-accent) var(--_pct, 50%),
          var(--lui-surface-active) var(--_pct, 50%),
          var(--lui-surface-active) 100%
        );
      }
      input[type='range']::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 1.125rem;
        height: 1.125rem;
        margin-top: -0.375rem;
        border-radius: var(--lui-radius-full);
        background: var(--lui-surface);
        border: 2px solid var(--lui-accent);
        box-shadow: var(--lui-shadow-xs);
      }
      input[type='range']::-moz-range-track {
        height: 0.375rem;
        border-radius: var(--lui-radius-full);
        background: var(--lui-surface-active);
      }
      input[type='range']::-moz-range-progress {
        height: 0.375rem;
        border-radius: var(--lui-radius-full);
        background: var(--lui-accent);
      }
      input[type='range']::-moz-range-thumb {
        width: 1.125rem;
        height: 1.125rem;
        border-radius: var(--lui-radius-full);
        background: var(--lui-surface);
        border: 2px solid var(--lui-accent);
      }
    `,
  ];

  @property({ type: Number }) value = 50;
  @property({ type: Number, reflect: true }) min = 0;
  @property({ type: Number, reflect: true }) max = 100;
  @property({ type: Number, reflect: true }) step = 1;
  @property({ type: String, reflect: true }) label = '';

  private _initial = 50;

  override connectedCallback(): void {
    super.connectedCallback();
    this._initial = this.value;
    this.setFormValue(this.isDisabled ? null : String(this.value));
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('disabled')) {
      this.setFormValue(this.isDisabled ? null : String(this.value));
    }
  }

  override formResetCallback(): void {
    this.value = this._initial;
  }

  override render() {
    const span = this.max - this.min || 1;
    const pct = Math.min(100, Math.max(0, ((this.value - this.min) / span) * 100));
    return html`
      <input
        part="input"
        type="range"
        style=${`--_pct:${pct}%`}
        name=${this.name || nothing}
        min=${this.min}
        max=${this.max}
        step=${this.step}
        .value=${live(String(this.value))}
        ?disabled=${this.isDisabled}
        aria-label=${this.label || nothing}
        @input=${(e: Event) => {
          this.value = Number((e.target as HTMLInputElement).value);
          this.emit('lui-input', { value: this.value });
        }}
        @change=${(e: Event) => {
          this.value = Number((e.target as HTMLInputElement).value);
          this.emit('lui-change', { value: this.value });
        }}
      />
    `;
  }
}

registerElement('lui-slider', LuiSlider);
declare global { interface HTMLElementTagNameMap { 'lui-slider': LuiSlider; } }
