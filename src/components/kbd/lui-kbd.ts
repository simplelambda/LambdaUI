import { css, html } from 'lit';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiKbd extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; vertical-align: baseline; }
      kbd {
        display: inline-flex;
        align-items: center;
        padding: 0.0625rem 0.375rem;
        border: 1px solid var(--lui-border-strong);
        border-bottom-width: 2px;
        border-radius: var(--lui-radius-xs);
        background: var(--lui-surface-subtle);
        color: var(--lui-text-primary);
        font-family: var(--lui-font-mono);
        font-size: var(--lui-text-xs);
        line-height: 1.4;
      }
    `,
  ];

  override render() {
    return html`<kbd part="base"><slot></slot></kbd>`;
  }
}

registerElement('lui-kbd', LuiKbd);
declare global { interface HTMLElementTagNameMap { 'lui-kbd': LuiKbd; } }
