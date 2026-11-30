import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiPageLayout extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-6);
        width: 100%;
        max-width: 68rem;
        margin-inline: auto;
      }
      :host([max-width='sm']) .base { max-width: 42rem; }
      :host([max-width='md']) .base { max-width: 56rem; }
      :host([max-width='full']) .base { max-width: none; }
    `,
  ];

  @property({ type: String, reflect: true, attribute: 'max-width' }) maxWidth: 'sm' | 'md' | 'lg' | 'full' = 'lg';

  override render() {
    return html`
      <div part="base" class="base">
        <slot name="header"></slot>
        <slot></slot>
        <slot name="footer"></slot>
      </div>
    `;
  }
}

registerElement('lui-page-layout', LuiPageLayout);
declare global { interface HTMLElementTagNameMap { 'lui-page-layout': LuiPageLayout; } }
