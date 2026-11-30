import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import {
  actionButtonStyles,
  type ActionSize,
  type ActionTone,
  type ActionVariant,
} from '../../primitives/action/index.js';
import '../spinner/lui-spinner.js';

export type ButtonVariant = ActionVariant;
export type ButtonTone = ActionTone;
export type ButtonSize = ActionSize;
export type ButtonType = 'button' | 'submit' | 'reset';

export class LuiButton extends LuiElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    actionButtonStyles,
    css`
      :host([full-width]) {
        display: flex;
        width: 100%;
      }
      button {
        width: 100%;
      }
      :host([variant='link']) button:hover:not(:disabled):not([aria-busy='true']) .label {
        text-decoration: underline;
        text-underline-offset: 0.18em;
      }
      .action-content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--lui-control-gap);
        min-width: 0;
        max-width: 100%;
      }
      .label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  @property({ type: String, reflect: true }) variant: ButtonVariant = 'solid';
  @property({ type: String, reflect: true }) tone: ButtonTone = 'primary';
  @property({ type: String, reflect: true }) size: ButtonSize = 'md';
  @property({ type: String, reflect: true }) type: ButtonType = 'button';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: Boolean, reflect: true, attribute: 'full-width' }) fullWidth = false;
  @property({ type: String, reflect: true }) label = '';

  @query('button')
  private _button?: HTMLButtonElement;

  private _formDisabled = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleHostClickCapture, { capture: true });
    this.addEventListener('click', this.handleHostClickBubble);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('click', this.handleHostClickCapture, { capture: true });
    this.removeEventListener('click', this.handleHostClickBubble);
  }

  formDisabledCallback(disabled: boolean): void {
    this._formDisabled = disabled;
    this.requestUpdate();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('loading')) {
      this.setCustomState('loading', this.loading);
    }
  }

  override focus(options?: FocusOptions): void {
    this._button?.focus(options);
  }

  override blur(): void {
    this._button?.blur();
  }

  private handleHostClickCapture = (event: MouseEvent): void => {
    if (this.disabled || this._formDisabled || this.loading) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  private handleHostClickBubble = (event: MouseEvent): void => {
    if (this.disabled || this._formDisabled || this.loading) return;
    const form = this._internals?.form;
    if (!form || (this.type !== 'submit' && this.type !== 'reset')) return;
    queueMicrotask(() => {
      if (event.defaultPrevented || !this.isConnected) return;
      if (this.type === 'submit') form.requestSubmit();
      else if (this.type === 'reset') form.reset();
    });
  };

  private handleClick = (event: MouseEvent): void => {
    if (this.disabled || this._formDisabled || this.loading) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  override render() {
    const isDisabled = this.disabled || this._formDisabled;
    const spinnerSize = this.size === 'sm' ? 'xs' : 'sm';
    return html`
      <button
        part="base"
        type=${this.type}
        ?disabled=${isDisabled}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-label=${this.label || nothing}
        @click=${this.handleClick}
      >
        <span class="action-content">
          <slot name="start"></slot>
          <span part="label" class="label"><slot></slot></span>
          <slot name="end"></slot>
        </span>
        ${this.loading
          ? html`
              <span part="spinner" class="spinner-overlay">
                <lui-spinner size=${spinnerSize}></lui-spinner>
              </span>
            `
          : nothing}
      </button>
    `;
  }
}

registerElement('lui-button', LuiButton);

declare global {
  interface HTMLElementTagNameMap {
    'lui-button': LuiButton;
  }
}
