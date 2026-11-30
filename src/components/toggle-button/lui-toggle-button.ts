import { LitElement, css, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import { actionButtonStyles, type ActionSize } from '../../primitives/action/index.js';

export class LuiToggleButton extends LuiElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    actionButtonStyles,
    css`
      :host {
        --_bg: var(--lui-surface);
        --_bg-hover: var(--lui-surface-hover);
        --_bg-active: var(--lui-surface-active);
        --_fg: var(--lui-text-primary);
        --_border: var(--lui-border-strong);
      }
      button[aria-pressed='true'] {
        background: var(--lui-accent-subtle);
        border-color: var(--lui-accent-border);
        color: var(--lui-accent-text);
      }
      button[aria-pressed='true']:hover:not(:disabled) {
        background: var(--lui-accent-subtle-hover);
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) pressed = false;
  @property({ type: String, reflect: true }) size: ActionSize = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;

  @query('button')
  private _button?: HTMLButtonElement;

  override focus(options?: FocusOptions): void {
    this._button?.focus(options);
  }

  override blur(): void {
    this._button?.blur();
  }

  private handleClick = (): void => {
    if (this.disabled) return;
    this.pressed = !this.pressed;
    this.emit('lui-change', { pressed: this.pressed });
  };

  override render() {
    return html`
      <button
        part="base"
        type="button"
        aria-pressed=${this.pressed ? 'true' : 'false'}
        ?disabled=${this.disabled}
        @click=${this.handleClick}
      >
        <slot name="start"></slot>
        <slot></slot>
      </button>
    `;
  }
}

registerElement('lui-toggle-button', LuiToggleButton);

declare global {
  interface HTMLElementTagNameMap {
    'lui-toggle-button': LuiToggleButton;
  }
}
