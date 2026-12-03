import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiGrid extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: grid;
        text-align: inherit;
        gap: var(--lui-space-4);
        min-width: 0;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--_min-w, 15rem)), 1fr));
      }
      :host([width='fit']) { inline-size: fit-content; max-inline-size: 100%; }
      :host([align='start']) { align-items: start; }
      :host([align='center']) { align-items: center; }
      :host([align='end']) { align-items: end; }
      :host([align='baseline']) { align-items: baseline; }
      :host([justify='start']) { justify-items: start; }
      :host([justify='center']) { justify-items: center; }
      :host([justify='end']) { justify-items: end; }
      :host([gap='0']) { gap: 0; }
      :host([gap='1']) { gap: var(--lui-space-1); }
      :host([gap='2']) { gap: var(--lui-space-2); }
      :host([gap='3']) { gap: var(--lui-space-3); }
      :host([gap='4']) { gap: var(--lui-space-4); }
      :host([gap='5']) { gap: var(--lui-space-5); }
      :host([gap='6']) { gap: var(--lui-space-6); }
      :host([gap='8']) { gap: var(--lui-space-8); }
    `,
  ];

  @property({ type: String, reflect: true }) columns = 'auto';
  @property({ type: String, reflect: true, attribute: 'min-item-width' }) minItemWidth = '15rem';
  @property({ type: String, reflect: true }) gap = '4';

  @property({ type: String, reflect: true }) align: 'start' | 'center' | 'end' | 'stretch' | 'baseline' = 'stretch';
  @property({ type: String, reflect: true }) justify: 'start' | 'center' | 'end' | 'stretch' = 'stretch';
  @property({ type: String, reflect: true }) width: 'auto' | 'fit' = 'auto';

  protected override updated(changed: PropertyValues): void {
    if (changed.has('columns') || changed.has('minItemWidth')) {
      const n = Number(this.columns);
      if (this.columns !== 'auto' && Number.isInteger(n) && n > 0) {
        this.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
      } else {
        this.style.removeProperty('grid-template-columns');
        this.style.setProperty('--_min-w', this.minItemWidth || '15rem');
      }
    }
  }

  override render() {
    return html`<slot></slot>`;
  }
}

registerElement('lui-grid', LuiGrid);
declare global { interface HTMLElementTagNameMap { 'lui-grid': LuiGrid; } }
