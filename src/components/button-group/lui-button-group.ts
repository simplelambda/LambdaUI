import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type ButtonGroupOrientation = 'horizontal' | 'vertical';

export class LuiButtonGroup extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
      }
      .group {
        display: inline-flex;
        flex-direction: row;
        align-items: center;
        gap: var(--lui-space-2);
      }
      :host([orientation='vertical']) .group {
        flex-direction: column;
        align-items: stretch;
      }
      :host([attached]) .group {
        gap: 0;
      }
      :host([attached]) ::slotted(*) {
        --lui-button-radius: 0;
      }
      :host([attached]:not([orientation='vertical'])) ::slotted(:first-child) {
        --lui-button-radius: var(--lui-radius-md) 0 0 var(--lui-radius-md);
      }
      :host([attached]:not([orientation='vertical'])) ::slotted(:last-child) {
        --lui-button-radius: 0 var(--lui-radius-md) var(--lui-radius-md) 0;
      }
      :host([attached][orientation='vertical']) ::slotted(:first-child) {
        --lui-button-radius: var(--lui-radius-md) var(--lui-radius-md) 0 0;
      }
      :host([attached][orientation='vertical']) ::slotted(:last-child) {
        --lui-button-radius: 0 0 var(--lui-radius-md) var(--lui-radius-md);
      }
    `,
  ];

  @property({ type: String, reflect: true }) orientation: ButtonGroupOrientation = 'horizontal';
  @property({ type: Boolean, reflect: true }) attached = false;
  @property({ type: String, reflect: true }) label = '';

  override render() {
    return html`
      <div part="base" class="group" role="group" aria-label=${this.label || nothing}>
        <slot></slot>
      </div>
    `;
  }
}

registerElement('lui-button-group', LuiButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    'lui-button-group': LuiButtonGroup;
  }
}
