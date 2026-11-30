import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type CheckboxGroupOrientation = 'vertical' | 'horizontal';

export class LuiCheckboxGroup extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
      }
      .group {
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-2);
      }
      :host([orientation='horizontal']) .group {
        flex-direction: row;
        flex-wrap: wrap;
        gap: var(--lui-space-4);
      }
    `,
  ];

  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) orientation: CheckboxGroupOrientation = 'vertical';

  override render() {
    return html`
      <div part="base" class="group" role="group" aria-label=${this.label || nothing}>
        <slot></slot>
      </div>
    `;
  }
}

registerElement('lui-checkbox-group', LuiCheckboxGroup);

declare global {
  interface HTMLElementTagNameMap {
    'lui-checkbox-group': LuiCheckboxGroup;
  }
}
