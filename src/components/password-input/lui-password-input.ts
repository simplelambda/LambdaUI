import { css, html, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiFormControl, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import type { InputSize } from '../input/index.js';
import '../input/lui-input.js';
import '../icon/lui-icon.js';

export class LuiPasswordInput extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; min-width: 0; }
      .toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.5rem;
        height: 1.5rem;
        padding: 0;
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-muted);
        cursor: pointer;
      }
      .toggle:hover:not(:disabled) {
        background: var(--lui-surface-hover);
        color: var(--lui-text-primary);
      }
      .toggle:focus-visible { ${focusRingMixin} }
      .toggle:disabled { cursor: not-allowed; opacity: 0.5; }
    `,
  ];

  @property({ type: String }) value = '';
  @property({ type: String, reflect: true }) placeholder = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) size: InputSize = 'md';
  @property({ type: String, attribute: 'show-label' }) showLabel = 'Show password';
  @property({ type: String, attribute: 'hide-label' }) hideLabel = 'Hide password';
  @property({ type: String, attribute: 'required-message' }) requiredMessage = 'This field is required.';

  @state() private _visible = false;

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('disabled') || changed.has('required') || changed.has('requiredMessage')) {
      this.setFormValue(this.isDisabled ? null : this.value);
      if (this.required && !this.value) this.setValidity({ valueMissing: true }, this.requiredMessage, this);
      else this.setValidity({});
    }
  }

  override formResetCallback(): void {
    this.value = '';
    this._visible = false;
  }

  private onInput = (e: Event): void => {
    e.stopPropagation();
    const val = (e as CustomEvent<{ value: string }>).detail.value;
    this.value = val;
    this.emit('lui-input', { value: val });
  };

  private onChange = (e: Event): void => {
    e.stopPropagation();
    const val = (e as CustomEvent<{ value: string }>).detail.value;
    this.value = val;
    this.emit('lui-change', { value: val });
  };

  override render() {
    const toggleLabel = this._visible ? this.hideLabel : this.showLabel;
    return html`
      <lui-input
        exportparts="base: input-base, input: input"
        type=${this._visible ? 'text' : 'password'}
        .value=${this.value}
        placeholder=${this.placeholder}
        label=${this.label}
        size=${this.size}
        ?disabled=${this.isDisabled}
        ?required=${this.required}
        ?invalid=${this.invalid}
        @lui-input=${this.onInput}
        @lui-change=${this.onChange}
      >
        <button
          slot="end"
          part="toggle"
          class="toggle"
          type="button"
          ?disabled=${this.isDisabled}
          aria-label=${toggleLabel}
          aria-pressed=${this._visible ? 'true' : 'false'}
          @click=${() => { this._visible = !this._visible; }}
        >
          <lui-icon name=${this._visible ? 'eye-off' : 'eye'} size="sm"></lui-icon>
        </button>
      </lui-input>
    `;
  }
}

registerElement('lui-password-input', LuiPasswordInput);
declare global { interface HTMLElementTagNameMap { 'lui-password-input': LuiPasswordInput; } }
