import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiLabel extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-block;
        color: var(--lui-text-primary);
        font-size: var(--lui-text-sm);
        font-weight: var(--lui-font-weight-medium);
        line-height: var(--lui-leading-snug);
      }
      :host([disabled]) {
        color: var(--lui-disabled-text);
      }
      label {
        display: inline-flex;
        align-items: baseline;
        gap: var(--lui-space-1);
        cursor: pointer;
      }
      :host([disabled]) label {
        cursor: not-allowed;
      }
      .req {
        color: var(--lui-danger);
      }
    `,
  ];

  @property({ type: String, reflect: true })
  for = '';

  @property({ type: Boolean, reflect: true })
  required = false;

  @property({ type: Boolean, reflect: true })
  disabled = false;

  private handleClick = (): void => {
    if (this.disabled || !this.for) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = root.getElementById?.(this.for);
    if (target && typeof target.focus === 'function') {
      target.focus();
    }
  };

  override render() {
    return html`
      <label part="base" for=${this.for || nothing} @click=${this.handleClick}>
        <slot></slot>
        ${this.required ? html`<span class="req" aria-hidden="true">*</span>` : nothing}
      </label>
    `;
  }
}

registerElement('lui-label', LuiLabel);

declare global {
  interface HTMLElementTagNameMap {
    'lui-label': LuiLabel;
  }
}
