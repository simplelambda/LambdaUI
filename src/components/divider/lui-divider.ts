import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type DividerOrientation = 'horizontal' | 'vertical';

export class LuiDivider extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
      }
      :host([orientation='vertical']) {
        display: inline-flex;
        align-self: stretch;
        min-height: 1rem;
      }
      .line {
        border: 0;
        margin: 0;
        background: var(--lui-border);
      }
      .horizontal {
        width: 100%;
        height: 1px;
      }
      .vertical {
        width: 1px;
        height: 100%;
      }
    `,
  ];

  @property({ type: String, reflect: true })
  orientation: DividerOrientation = 'horizontal';

  override render() {
    if (this.orientation === 'vertical') {
      return html`<div part="base" class="line vertical" role="separator" aria-orientation="vertical"></div>`;
    }
    return html`<hr part="base" class="line horizontal" />`;
  }
}

registerElement('lui-divider', LuiDivider);

declare global {
  interface HTMLElementTagNameMap {
    'lui-divider': LuiDivider;
  }
}
