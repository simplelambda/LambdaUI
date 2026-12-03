import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { spacing, type LayoutGap } from '../../core/layout.js';
import type { HeadingLevel } from '../heading/lui-heading.js';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import '../heading/lui-heading.js';
import '../text/lui-text.js';

export class LuiPageHeader extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; text-align: inherit; }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(--lui-page-header-gap, var(--lui-space-2));
        padding-block-end: var(--lui-space-4);
        border-bottom: 1px solid var(--lui-border);
      }
      :host([variant='plain']) .base { border: 0; padding-block-end: 0; }
      :host([align='center']) .row { align-items: center; }
      :host([align='end']) .row { align-items: flex-end; }
      :host([direction='column']) .row { flex-direction: column; }
      :host([direction='column']) .identity { flex: 0 1 auto; }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--lui-page-header-row-gap, var(--_gap));
      }
      .identity { display: flex; align-items: flex-start; gap: var(--lui-space-3); min-inline-size: 0; flex: 1 1 16rem; }
      .titles { display: flex; flex-direction: column; gap: var(--lui-space-1); min-width: 0; flex: 1 1 16rem; }
      .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--lui-space-2); }
    `,
  ];

  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, reflect: true }) description = '';

  @property({ type: Number, reflect: true, attribute: 'heading-level' }) headingLevel: HeadingLevel = 1;
  @property({ type: String, reflect: true }) align: 'start' | 'center' | 'end' = 'start';
  @property({ type: String, reflect: true }) direction: 'row' | 'column' = 'row';
  @property({ type: String, reflect: true }) gap: LayoutGap = '4';
  @property({ type: String, reflect: true }) variant: 'default' | 'plain' = 'default';

  override render() {
    return html`
      <header part="base" class="base">
        <slot name="breadcrumbs"></slot>
        <div part="row" class="row" style=${styleMap({ '--_gap': spacing(this.gap, '4') })}>
          <div part="identity" class="identity">
            <slot name="icon"></slot>
            <div class="titles">
              <slot name="heading">${this.heading ? html`<lui-heading .level=${this.headingLevel} size="2xl">${this.heading}</lui-heading>` : nothing}</slot>
              <slot name="description">${this.description ? html`<lui-text size="sm" tone="secondary">${this.description}</lui-text>` : nothing}</slot>
            </div>
          </div>
          <div part="actions" class="actions"><slot name="actions"></slot></div>
        </div>
      </header>
    `;
  }
}

registerElement('lui-page-header', LuiPageHeader);
declare global { interface HTMLElementTagNameMap { 'lui-page-header': LuiPageHeader; } }
