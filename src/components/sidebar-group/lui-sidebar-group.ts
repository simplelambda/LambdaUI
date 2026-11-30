import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiSidebarGroup extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      .group { display: flex; flex-direction: column; gap: var(--lui-space-0-5); }
      .heading {
        padding: var(--lui-space-1) var(--lui-space-2);
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-semibold);
        color: var(--lui-text-muted);
      }
      :host([collapsed]) .heading { display: none; }
    `,
  ];

  @property({ type: String, reflect: true }) heading = '';
  @property({ type: Boolean, reflect: true }) collapsed = false;

  override render() {
    return html`
      <div part="base" class="group" role="group" aria-label=${this.heading || nothing}>
        ${this.heading ? html`<div class="heading">${this.heading}</div>` : nothing}
        <slot></slot>
      </div>
    `;
  }
}

registerElement('lui-sidebar-group', LuiSidebarGroup);
declare global { interface HTMLElementTagNameMap { 'lui-sidebar-group': LuiSidebarGroup; } }
