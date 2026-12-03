import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import {
  actionButtonStyles,
  type ActionSize,
  type ActionTone,
} from '../../primitives/action/index.js';
import '../icon/lui-icon.js';
import '../spinner/lui-spinner.js';

export type IconButtonVariant = 'solid' | 'outline' | 'ghost';

export class LuiIconButton extends LuiElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    actionButtonStyles,
    css`
      button {
        width: var(--_height);
        padding: 0;
      }
      button[aria-pressed='true'] {
        background: var(--lui-accent-subtle);
        border-color: var(--lui-accent-border);
        color: var(--lui-accent-text);
      }
      button[aria-pressed='true']:hover:not(:disabled) {
        background: var(--lui-accent-subtle-hover);
      }
      .action-content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    `,
  ];

  @property({ type: String, reflect: true }) icon = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) variant: IconButtonVariant = 'ghost';
  @property({ type: String, reflect: true }) tone: ActionTone = 'neutral';
  @property({ type: String, reflect: true }) size: ActionSize = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: Boolean, reflect: true }) toggle = false;
  @property({ type: Boolean, reflect: true }) pressed = false;
  @property({ type: String }) tooltip?: string;

  @query('button')
  private _button?: HTMLButtonElement;

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleHostClickCapture, { capture: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('click', this.handleHostClickCapture, { capture: true });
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

  private handleHostClickCapture = (e: MouseEvent): void => {
    if (this.disabled || this.loading) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };

  private handleClick = (e: MouseEvent): void => {
    if (this.disabled || this.loading) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (this.toggle) {
      this.pressed = !this.pressed;
      this.emit('lui-change', { pressed: this.pressed });
    }
  };

  override render() {
    const iconSize = this.size === 'sm' ? 'sm' : this.size === 'lg' ? 'lg' : 'md';
    const spinnerSize = this.size === 'sm' ? 'xs' : 'sm';
    return html`
      <button
        part="base"
        type="button"
        ?disabled=${this.disabled}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-label=${this.label}
        aria-pressed=${this.toggle ? String(this.pressed) : nothing}
        title=${(this.tooltip ?? this.label) || nothing}
        @click=${this.handleClick}
      >
        <span class="action-content">
          ${this.icon
            ? html`<lui-icon name=${this.icon} size=${iconSize}></lui-icon>`
            : html`<slot></slot>`}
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

registerElement('lui-icon-button', LuiIconButton);

declare global {
  interface HTMLElementTagNameMap {
    'lui-icon-button': LuiIconButton;
  }
}
