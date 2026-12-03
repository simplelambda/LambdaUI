import { css, html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { spacing, type LayoutGap } from '../../core/layout.js';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiPageLayout extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; text-align: inherit; width: 100%; }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(--lui-page-layout-gap, var(--_gap));
        width: 100%;
        max-width: 68rem;
        margin-inline: auto;
      }
      :host([align='start']) .base { margin-inline-start: 0; }
      :host([align='end']) .base { margin-inline-end: 0; }
      :host([max-width='sm']) .base { max-width: 42rem; }
      :host([max-width='md']) .base { max-width: 56rem; }
      :host([max-width='full']) .base { max-width: none; }
    `,
  ];

  @property({ type: String, reflect: true, attribute: 'max-width' }) maxWidth: 'sm' | 'md' | 'lg' | 'full' = 'lg';

  @property({ type: String, reflect: true }) align: 'start' | 'center' | 'end' = 'center';
  @property({ type: String, reflect: true }) gap: LayoutGap = '6';

  override render() {
    return html`
      <div part="base" class="base" style=${styleMap({ '--_gap': spacing(this.gap, '6') })}>
        <slot name="header"></slot>
        <slot></slot>
        <slot name="footer"></slot>
      </div>
    `;
  }
}

registerElement('lui-page-layout', LuiPageLayout);
declare global { interface HTMLElementTagNameMap { 'lui-page-layout': LuiPageLayout; } }
