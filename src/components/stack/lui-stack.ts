import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiStack extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        justify-content: flex-start;
        gap: var(--lui-space-3);
        min-width: 0;
      }
      :host([direction='row']) { flex-direction: row; }
      :host([width='fit']) { inline-size: fit-content; max-inline-size: 100%; }
      :host([wrap]) { flex-wrap: wrap; }
      :host([gap='0']) { gap: 0; }
      :host([gap='1']) { gap: var(--lui-space-1); }
      :host([gap='2']) { gap: var(--lui-space-2); }
      :host([gap='3']) { gap: var(--lui-space-3); }
      :host([gap='4']) { gap: var(--lui-space-4); }
      :host([gap='5']) { gap: var(--lui-space-5); }
      :host([gap='6']) { gap: var(--lui-space-6); }
      :host([gap='8']) { gap: var(--lui-space-8); }
      :host([align='start']) { align-items: flex-start; }
      :host([align='center']) { align-items: center; }
      :host([align='end']) { align-items: flex-end; }
      :host([align='baseline']) { align-items: baseline; }
      :host([justify='center']) { justify-content: center; }
      :host([justify='end']) { justify-content: flex-end; }
      :host([justify='between']) { justify-content: space-between; }
      :host([justify='around']) { justify-content: space-around; }
      :host([justify='evenly']) { justify-content: space-evenly; }
    `,
  ];

  @property({ type: String, reflect: true }) direction: 'column' | 'row' = 'column';
  @property({ type: String, reflect: true }) gap = '3';
  @property({ type: String, reflect: true }) align = 'stretch';
  @property({ type: String, reflect: true }) justify = 'start';
  @property({ type: Boolean, reflect: true }) wrap = false;

  @property({ type: String, reflect: true }) width: 'auto' | 'fit' = 'auto';

  override render() {
    return html`<slot></slot>`;
  }
}

registerElement('lui-stack', LuiStack);
declare global { interface HTMLElementTagNameMap { 'lui-stack': LuiStack; } }
