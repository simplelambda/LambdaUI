import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiTabPanel extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      :host(:not([active])) { display: none; }
      .panel { padding-top: var(--lui-space-4); }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) active = false;

  override render() {
    return html`<div part="base" class="panel" role="tabpanel" ?hidden=${!this.active}><slot></slot></div>`;
  }
}

registerElement('lui-tab-panel', LuiTabPanel);
declare global { interface HTMLElementTagNameMap { 'lui-tab-panel': LuiTabPanel; } }
