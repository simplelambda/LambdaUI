import { css, html } from 'lit';
import { LuiElement, registerElement } from '../../core/index.js';

export class LuiSpacer extends LuiElement {
  static override styles = css`
    :host {
      display: block;
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      pointer-events: none;
    }
  `;

  override render() {
    return html``;
  }
}

registerElement('lui-spacer', LuiSpacer);
declare global { interface HTMLElementTagNameMap { 'lui-spacer': LuiSpacer; } }
