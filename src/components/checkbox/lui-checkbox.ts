import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { LuiFormControl, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export class LuiCheckbox extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
        --_box-size: 1.125rem;
        --_font-size: var(--lui-text-sm);
      }
      :host([size='sm']) {
        --_box-size: 1rem;
        --_font-size: var(--lui-text-xs);
      }
      :host([size='lg']) {
        --_box-size: 1.25rem;
        --_font-size: var(--lui-text-md);
      }

      label {
        position: relative;
        display: inline-flex;
        align-items: flex-start;
        gap: var(--lui-space-2);
        cursor: pointer;
        user-select: none;
        color: var(--lui-text-primary);
        font-size: var(--_font-size);
        line-height: var(--lui-leading-snug);
        touch-action: manipulation;
      }
      label.disabled {
        cursor: not-allowed;
        color: var(--lui-disabled-text);
      }

      input {
        position: absolute;
        opacity: 0;
        width: var(--_box-size);
        height: var(--_box-size);
        margin: 0;
        cursor: inherit;
      }

      .control {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: var(--_box-size);
        height: var(--_box-size);
        margin-top: 0.125rem;
        border: 1.5px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-xs);
        background: var(--lui-surface);
        color: var(--lui-on-accent);
        transition:
          background-color var(--lui-duration-state) var(--lui-ease-standard),
          border-color var(--lui-duration-state) var(--lui-ease-standard),
          transform var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      .control lui-icon {
        transition:
          opacity var(--lui-duration-state) var(--lui-ease-standard),
          transform var(--lui-duration-state) var(--lui-ease-indicator);
      }
      label:active:not(.disabled) .control {
        transform: scale(calc(1 - 0.06 * var(--lui-motion-scale, 1)));
      }

      label:hover:not(.disabled) .control {
        border-color: var(--lui-accent);
      }

      .control.checked {
        background: var(--lui-accent);
        border-color: var(--lui-accent);
      }

      .control.invalid {
        border-color: var(--lui-danger);
      }

      label.disabled .control {
        background: var(--lui-disabled-bg);
        border-color: var(--lui-disabled-border);
        color: var(--lui-disabled-text);
      }

      input:focus-visible + .control {
        ${focusRingMixin}
      }

      .label-text {
        min-width: 0;
      }
    `,
  ];

  @property({ type: Boolean, reflect: true })
  checked = false;

  @property({ type: Boolean, reflect: true })
  indeterminate = false;

  @property({ type: String, reflect: true })
  value = 'on';

  @property({ type: String, reflect: true })
  size: CheckboxSize = 'md';

  @property({ type: Boolean, attribute: 'default-checked' })
  defaultChecked = false;

  @property({ type: String, attribute: 'required-message' })
  requiredMessage = 'This field is required.';

  @query('input')
  private _input?: HTMLInputElement;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.checked && this.defaultChecked) {
      this.checked = true;
    }
    this.syncFormState();
  }

  protected override updated(changed: PropertyValues): void {
    if (this._input) {
      this._input.indeterminate = this.indeterminate;
    }
    if (changed.has('checked') || changed.has('required') || changed.has('disabled') || changed.has('value')) {
      this.syncFormState();
    }
  }

  private syncFormState(): void {
    this.setFormValue(this.isDisabled || !this.checked ? null : this.value);
    if (this.required && !this.checked) {
      this.setValidity({ valueMissing: true }, this.requiredMessage, this._input);
    } else {
      this.setValidity({});
    }
  }

  override formResetCallback(): void {
    this.checked = this.defaultChecked;
    this.indeterminate = false;
    this.syncFormState();
  }

  override focus(options?: FocusOptions): void {
    this._input?.focus(options);
  }

  override blur(): void {
    this._input?.blur();
  }

  private handleChange = (event: Event): void => {
    if (this.isDisabled) return;
    const input = event.target as HTMLInputElement;
    this.checked = input.checked;
    this.indeterminate = false;
    this.syncFormState();
    this.emit('lui-change', { checked: this.checked, value: this.value });
  };

  override render() {
    const disabled = this.isDisabled;
    const active = this.checked || this.indeterminate;
    return html`
      <label part="base" class=${disabled ? 'disabled' : ''}>
        <input
          type="checkbox"
          name=${this.name || nothing}
          .value=${this.value}
          .checked=${live(this.checked)}
          ?disabled=${disabled}
          ?required=${this.required}
          aria-checked=${this.indeterminate ? 'mixed' : this.checked ? 'true' : 'false'}
          aria-invalid=${this.invalid ? 'true' : nothing}
          @change=${this.handleChange}
        />
        <span
          part="control"
          class="control ${active ? 'checked' : ''} ${this.invalid ? 'invalid' : ''}"
          aria-hidden="true"
        >
          ${this.indeterminate
            ? html`<lui-icon name="minus" size="xs" stroke-width="2.5"></lui-icon>`
            : this.checked
              ? html`<lui-icon name="check" size="xs" stroke-width="2.5"></lui-icon>`
              : nothing}
        </span>
        <span part="label" class="label-text"><slot></slot></span>
      </label>
    `;
  }
}

registerElement('lui-checkbox', LuiCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'lui-checkbox': LuiCheckbox;
  }
}
