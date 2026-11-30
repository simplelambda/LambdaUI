import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { LuiFormControl, registerElement, baseReset } from '../../core/index.js';

export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

export class LuiTextarea extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }
      textarea {
        display: block;
        width: 100%;
        padding: var(--lui-space-2) var(--lui-control-px-md);
        margin: 0;
        background: var(--lui-surface);
        border: 1px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-md);
        color: var(--lui-text-primary);
        font: inherit;
        font-size: var(--lui-text-sm);
        line-height: var(--lui-leading-normal);
        resize: vertical;
        outline: none;
        transition:
          border-color var(--lui-duration-fast) var(--lui-ease-standard),
          box-shadow var(--lui-duration-fast) var(--lui-ease-standard);
      }
      :host([resize='none']) textarea { resize: none; }
      :host([resize='horizontal']) textarea { resize: horizontal; }
      :host([resize='both']) textarea { resize: both; }
      textarea::placeholder {
        color: var(--lui-text-muted);
      }
      textarea:hover:not(:disabled) {
        border-color: var(--lui-text-muted);
      }
      textarea:focus:not(:disabled) {
        border-color: var(--lui-border-focus);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--lui-focus-ring-color) 28%, transparent);
      }
      textarea.invalid {
        border-color: var(--lui-danger);
      }
      textarea:read-only:not(:disabled) {
        background: var(--lui-surface-subtle);
      }
      textarea:disabled {
        background: var(--lui-disabled-bg);
        border-color: var(--lui-disabled-border);
        color: var(--lui-disabled-text);
        cursor: not-allowed;
        resize: none;
      }
    `,
  ];

  @property({ type: String }) value = '';
  @property({ type: String, attribute: 'default-value' }) defaultValue = '';
  @property({ type: String, reflect: true }) placeholder = '';
  @property({ type: Number, reflect: true }) rows = 4;
  @property({ type: String, reflect: true }) resize: TextareaResize = 'vertical';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Number }) maxlength?: number;
  @property({ type: String, attribute: 'required-message' }) requiredMessage = 'This field is required.';

  @query('textarea')
  private _textarea?: HTMLTextAreaElement;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.value && this.defaultValue) this.value = this.defaultValue;
    this.syncFormState();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('required') || changed.has('disabled') || changed.has('requiredMessage')) {
      this.syncFormState();
    }
  }

  private syncFormState(): void {
    this.setFormValue(this.isDisabled ? null : this.value);
    if (this.required && !this.value) {
      this.setValidity({ valueMissing: true }, this.requiredMessage, this._textarea);
    } else {
      this.setValidity({});
    }
  }

  override formResetCallback(): void {
    this.value = this.defaultValue;
    this.syncFormState();
  }

  override focus(options?: FocusOptions): void {
    this._textarea?.focus(options);
  }

  override blur(): void {
    this._textarea?.blur();
  }

  private handleInput = (e: Event): void => {
    if (this.isDisabled || this.readonly) return;
    this.value = (e.target as HTMLTextAreaElement).value;
    this.syncFormState();
    this.emit('lui-input', { value: this.value });
  };

  private handleChange = (): void => {
    if (this.isDisabled || this.readonly) return;
    this.syncFormState();
    this.emit('lui-change', { value: this.value });
  };

  override render() {
    return html`
      <textarea
        part="textarea"
        class=${this.invalid ? 'invalid' : ''}
        .value=${live(this.value)}
        name=${this.name || nothing}
        rows=${this.rows}
        placeholder=${this.placeholder || nothing}
        maxlength=${this.maxlength ?? nothing}
        ?disabled=${this.isDisabled}
        ?readonly=${this.readonly}
        ?required=${this.required}
        aria-label=${this.label || nothing}
        aria-invalid=${this.invalid ? 'true' : nothing}
        @input=${this.handleInput}
        @change=${this.handleChange}
      ></textarea>
    `;
  }
}

registerElement('lui-textarea', LuiTextarea);

declare global {
  interface HTMLElementTagNameMap {
    'lui-textarea': LuiTextarea;
  }
}
