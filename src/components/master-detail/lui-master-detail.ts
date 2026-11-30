import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiMasterDetail extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
      }
      .grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
        background: var(--lui-surface);
        overflow: hidden;
      }
      .master {
        border-bottom: 1px solid var(--lui-border);
        padding: var(--lui-space-4);
        min-width: 0;
      }
      .detail {
        padding: var(--lui-space-5);
        min-width: 0;
      }
      @container (min-width: 42rem) {
        .grid {
          grid-template-columns: var(--_master-w, 20rem) minmax(0, 1fr);
        }
        .master {
          border-bottom: 0;
          border-inline-end: 1px solid var(--lui-border);
        }
      }
    `,
  ];

  @property({ type: String, reflect: true, attribute: 'master-width' }) masterWidth = '20rem';

  override render() {
    return html`
      <div class="grid" style=${`--_master-w:${this.masterWidth}`}>
        <section part="master" class="master"><slot name="master"></slot></section>
        <section part="detail" class="detail"><slot name="detail"></slot></section>
      </div>
    `;
  }
}

registerElement('lui-master-detail', LuiMasterDetail);
declare global { interface HTMLElementTagNameMap { 'lui-master-detail': LuiMasterDetail; } }
