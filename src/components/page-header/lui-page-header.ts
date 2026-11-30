import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import '../heading/lui-heading.js';
import '../text/lui-text.js';

export class LuiPageHeader extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-2);
        padding-bottom: var(--lui-space-4);
        border-bottom: 1px solid var(--lui-border);
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--lui-space-4);
      }
      .titles { display: flex; flex-direction: column; gap: var(--lui-space-1); min-width: 0; flex: 1 1 16rem; }
      .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--lui-space-2); }
    `,
  ];

  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, reflect: true }) description = '';

  override render() {
    return html`
      <header part="base" class="base">
        <slot name="breadcrumbs"></slot>
        <div class="row">
          <div class="titles">
            ${this.heading ? html`<lui-heading level="1" size="2xl">${this.heading}</lui-heading>` : nothing}
            ${this.description ? html`<lui-text size="sm" tone="secondary">${this.description}</lui-text>` : nothing}
          </div>
          <div class="actions"><slot name="actions"></slot></div>
        </div>
      </header>
    `;
  }
}

registerElement('lui-page-header', LuiPageHeader);
declare global { interface HTMLElementTagNameMap { 'lui-page-header': LuiPageHeader; } }
