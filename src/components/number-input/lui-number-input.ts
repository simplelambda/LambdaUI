import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { LuiFormControl, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import type { InputSize } from '../input/index.js';
import '../icon/lui-icon.js';

export class LuiNumberInput extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-block;
        width: 100%;
        --_h: var(--lui-control-height-md);
      }
      :host([size='sm']) { --_h: var(--lui-control-height-sm); }
      :host([size='lg']) { --_h: var(--lui-control-height-lg); }
      .base {
        display: flex;
        align-items: stretch;
        height: var(--_h);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-md);
        overflow: hidden;
      }
      .base:focus-within:not(.disabled) {
        border-color: var(--lui-border-focus);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--lui-focus-ring-color) 28%, transparent);
      }
      .base.disabled {
        background: var(--lui-disabled-bg);
        border-color: var(--lui-disabled-border);
        color: var(--lui-disabled-text);
      }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--_h);
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--lui-text-secondary);
        cursor: pointer;
        flex-shrink: 0;
      }
      button:hover:not(:disabled) {
        background: var(--lui-surface-hover);
        color: var(--lui-text-primary);
      }
      button:focus-visible { ${focusRingMixin} }
      button:disabled { color: var(--lui-disabled-text); cursor: not-allowed; }
      input {
        flex: 1 1 auto;
        min-width: 3rem;
        border: 0;
        border-inline: 1px solid var(--lui-border);
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: var(--lui-text-sm);
        font-variant-numeric: tabular-nums;
        text-align: center;
        outline: none;
      }
    `,
  ];

  @property({ type: Number }) value = 0;
  @property({ type: Number }) min?: number;
  @property({ type: Number }) max?: number;
  @property({ type: Number }) step = 1;
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, attribute: 'decrease-label' }) decreaseLabel = 'Decrease value';
  @property({ type: String, attribute: 'increase-label' }) increaseLabel = 'Increase value';
  @property({ type: String, reflect: true }) size: InputSize = 'md';

  private _initialValue = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    this._initialValue = this.value;
    this.setFormValue(this.isDisabled ? null : String(this.value));
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('disabled')) {
      this.setFormValue(this.isDisabled ? null : String(this.value));
    }
  }

  override formResetCallback(): void {
    this.value = this._initialValue;
  }

  private clamp(n: number): number {
    let v = n;
    if (this.min !== undefined) v = Math.max(this.min, v);
    if (this.max !== undefined) v = Math.min(this.max, v);
    return Number(v.toFixed(6));
  }

  private adjust(delta: number): void {
    if (this.isDisabled) return;
    const next = this.clamp(this.value + delta);
    if (next === this.value) return;
    this.value = next;
    this.emit('lui-change', { value: this.value });
  }

  private onInputChange = (e: Event): void => {
    if (this.isDisabled) return;
    const raw = Number((e.target as HTMLInputElement).value);
    if (Number.isNaN(raw)) return;
    this.value = this.clamp(raw);
    this.emit('lui-change', { value: this.value });
  };

  override render() {
    const disabled = this.isDisabled;
    const atMin = this.min !== undefined && this.value <= this.min;
    const atMax = this.max !== undefined && this.value >= this.max;
    return html`
      <div part="base" class="base ${disabled ? 'disabled' : ''}">
        <button
          type="button"
          aria-label=${this.decreaseLabel}
          ?disabled=${disabled || atMin}
          @click=${() => this.adjust(-this.step)}
        >
          <lui-icon name="minus" size="xs"></lui-icon>
        </button>
        <input
          part="input"
          type="text"
          inputmode="decimal"
          role="spinbutton"
          .value=${live(String(this.value))}
          aria-label=${this.label || nothing}
          aria-valuenow=${String(this.value)}
          aria-valuemin=${this.min ?? nothing}
          aria-valuemax=${this.max ?? nothing}
          ?disabled=${disabled}
          @change=${this.onInputChange}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'ArrowUp') { e.preventDefault(); this.adjust(this.step); }
            if (e.key === 'ArrowDown') { e.preventDefault(); this.adjust(-this.step); }
          }}
        />
        <button
          type="button"
          aria-label=${this.increaseLabel}
          ?disabled=${disabled || atMax}
          @click=${() => this.adjust(this.step)}
        >
          <lui-icon name="plus" size="xs"></lui-icon>
        </button>
      </div>
    `;
  }
}

registerElement('lui-number-input', LuiNumberInput);
declare global { interface HTMLElementTagNameMap { 'lui-number-input': LuiNumberInput; } }
