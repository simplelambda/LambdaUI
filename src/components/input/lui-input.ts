import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import {
  LuiFormControl,
  registerElement,
  baseReset,
} from '../../core/index.js';
import '../icon/lui-icon.js';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputType = 'text' | 'email' | 'url' | 'tel' | 'search' | 'password' | 'number';

export class LuiInput extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        --_height: var(--lui-control-height-md);
        --_px: var(--lui-control-px-md);
        --_font-size: var(--lui-text-sm);
        --_radius: var(--lui-input-radius, var(--lui-radius-md));
      }
      :host([size='sm']) {
        --_height: var(--lui-control-height-sm);
        --_px: var(--lui-control-px-sm);
        --_font-size: var(--lui-text-xs);
      }
      :host([size='lg']) {
        --_height: var(--lui-control-height-lg);
        --_px: var(--lui-control-px-lg);
        --_font-size: var(--lui-text-md);
      }

      .base {
        display: flex;
        align-items: center;
        gap: var(--lui-space-2);
        width: 100%;
        height: var(--_height);
        padding-inline: var(--_px);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border-strong);
        border-radius: var(--_radius);
        color: var(--lui-text-primary);
        transition:
          border-color var(--lui-duration-fast) var(--lui-ease-standard),
          box-shadow var(--lui-duration-fast) var(--lui-ease-standard),
          background-color var(--lui-duration-fast) var(--lui-ease-standard);
      }

      .base:hover:not(.disabled) {
        border-color: var(--lui-text-muted);
      }

      .base:focus-within:not(.disabled) {
        border-color: var(--lui-border-focus);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--lui-focus-ring-color) 28%, transparent);
      }

      .base.invalid {
        border-color: var(--lui-danger);
      }
      .base.invalid:focus-within {
        border-color: var(--lui-danger);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--lui-danger) 25%, transparent);
      }

      .base.readonly {
        background: var(--lui-surface-subtle);
      }

      .base.disabled {
        background: var(--lui-disabled-bg);
        border-color: var(--lui-disabled-border);
        color: var(--lui-disabled-text);
        cursor: not-allowed;
      }

      input {
        flex: 1 1 auto;
        min-width: 0;
        width: 100%;
        height: 100%;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: var(--_font-size);
        outline: none;
      }
      input::placeholder {
        color: var(--lui-text-muted);
      }
      input:disabled {
        cursor: not-allowed;
        color: var(--lui-disabled-text);
      }

      .affix {
        display: inline-flex;
        align-items: center;
        color: var(--lui-text-muted);
        flex-shrink: 0;
      }
      .affix[hidden] {
        display: none;
      }

      .clear-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.25rem;
        height: 1.25rem;
        padding: 0;
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-muted);
        cursor: pointer;
        flex-shrink: 0;
        transition:
          background-color var(--lui-duration-fast) var(--lui-ease-standard),
          color var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .clear-btn:hover {
        background: var(--lui-surface-hover);
        color: var(--lui-text-primary);
      }
      .clear-btn:focus-visible {
        outline: 2px solid var(--lui-focus-ring-color);
        outline-offset: 1px;
      }
    `,
  ];

  @property({ type: String })
  value = '';

  @property({ type: String, attribute: 'default-value' })
  defaultValue = '';

  @property({ type: String, reflect: true })
  type: InputType = 'text';

  @property({ type: String, reflect: true })
  size: InputSize = 'md';

  @property({ type: String, reflect: true })
  placeholder = '';

  @property({ type: String, reflect: true })
  label = '';

  @property({ type: Boolean, reflect: true })
  readonly = false;

  @property({ type: Boolean, reflect: true })
  clearable = false;

  @property({ type: Number })
  minlength?: number;

  @property({ type: Number })
  maxlength?: number;

  @property({ type: String })
  autocomplete = '';

  @property({ type: String })
  pattern = '';

  @property({ type: String, attribute: 'clear-label' })
  clearLabel = 'Clear';

  @property({ type: String, attribute: 'required-message' })
  requiredMessage = 'This field is required.';

  @query('input')
  protected _input?: HTMLInputElement;

  @state()
  private _hasStart = false;

  @state()
  private _hasEnd = false;

  private handleStartSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    this._hasStart = slot.assignedNodes({ flatten: true }).length > 0;
  };

  private handleEndSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement;
    this._hasEnd = slot.assignedNodes({ flatten: true }).length > 0;
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.value && this.defaultValue) {
      this.value = this.defaultValue;
    }
    this.syncFormState();
  }

  protected override updated(changed: PropertyValues): void {
    if (
      changed.has('value') ||
      changed.has('required') ||
      changed.has('invalid') ||
      changed.has('disabled') ||
      changed.has('minlength') ||
      changed.has('maxlength') ||
      changed.has('pattern') ||
      changed.has('type') ||
      changed.has('requiredMessage')
    ) {
      this.syncFormState();
    }
  }

  protected syncFormState(): void {
    this.setFormValue(this.isDisabled ? null : this.value);
    if (this.required && !this.value) {
      this.setValidity({ valueMissing: true }, this.requiredMessage, this._input);
    } else if (this._input && !this._input.validity.valid) {
      this.setValidity(
        {
          typeMismatch: this._input.validity.typeMismatch,
          tooShort: this._input.validity.tooShort,
          tooLong: this._input.validity.tooLong,
          patternMismatch: this._input.validity.patternMismatch,
        },
        this._input.validationMessage,
        this._input,
      );
    } else {
      this.setValidity({});
    }
  }

  override formResetCallback(): void {
    this.value = this.defaultValue;
    this.syncFormState();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') {
      this.value = state;
      this.syncFormState();
    }
  }

  override focus(options?: FocusOptions): void {
    this._input?.focus(options);
  }

  override blur(): void {
    this._input?.blur();
  }

  select(): void {
    this._input?.select();
  }

  clear(): void {
    if (this.isDisabled || this.readonly) return;
    this.value = '';
    this.syncFormState();
    this.emit('lui-input', { value: '' });
    this.emit('lui-change', { value: '' });
    this.emit('lui-clear');
    this._input?.focus();
  }

  protected handleInput = (event: Event): void => {
    if (this.isDisabled || this.readonly) return;
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.syncFormState();
    this.emit('lui-input', { value: this.value });
  };

  protected handleChange = (): void => {
    if (this.isDisabled || this.readonly) return;
    this.syncFormState();
    this.emit('lui-change', { value: this.value });
  };

  override render() {
    const disabled = this.isDisabled;
    const showClear = this.clearable && !disabled && !this.readonly && this.value.length > 0;
    const disableSpellcheck =
      this.type === 'email' || this.type === 'url' || this.type === 'password';

    return html`
      <div
        part="base"
        class="base ${disabled ? 'disabled' : ''} ${this.readonly ? 'readonly' : ''} ${this.invalid ? 'invalid' : ''}"
      >
        <span class="affix" ?hidden=${!this._hasStart}>
          <slot name="start" @slotchange=${this.handleStartSlotChange}></slot>
        </span>
        <input
          part="input"
          .value=${live(this.value)}
          type=${this.type}
          name=${this.name || nothing}
          placeholder=${this.placeholder || nothing}
          autocomplete=${this.autocomplete || nothing}
          pattern=${this.pattern || nothing}
          minlength=${this.minlength ?? nothing}
          maxlength=${this.maxlength ?? nothing}
          ?disabled=${disabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          spellcheck=${disableSpellcheck ? 'false' : nothing}
          aria-label=${this.label || nothing}
          aria-invalid=${this.invalid ? 'true' : nothing}
          @input=${this.handleInput}
          @change=${this.handleChange}
        />
        ${showClear
          ? html`
              <button
                part="clear-button"
                class="clear-btn"
                type="button"
                aria-label=${this.clearLabel || 'Clear'}
                @click=${this.clear}
              >
                <lui-icon name="x" size="xs"></lui-icon>
              </button>
            `
          : nothing}
        <span class="affix" ?hidden=${!this._hasEnd}>
          <slot name="end" @slotchange=${this.handleEndSlotChange}></slot>
        </span>
      </div>
    `;
  }
}

registerElement('lui-input', LuiInput);

declare global {
  interface HTMLElementTagNameMap {
    'lui-input': LuiInput;
  }
}
