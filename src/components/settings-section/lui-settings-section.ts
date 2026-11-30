import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiSettingsSection extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      section {
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-3);
      }
      .header {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      h2 {
        margin: 0;
        font-size: var(--lui-text-md);
        font-weight: var(--lui-font-weight-semibold);
        color: var(--lui-text-primary);
      }
      .desc {
        margin: 0;
        font-size: var(--lui-text-sm);
        color: var(--lui-text-muted);
      }
      .items {
        display: flex;
        flex-direction: column;
        background: var(--lui-surface);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
        overflow: hidden;
      }
      .items ::slotted(lui-settings-item:not(:last-child)) {
        border-bottom: 1px solid var(--lui-border-subtle);
      }
    `,
  ];

  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, reflect: true }) description = '';

  override render() {
    return html`
      <section part="base">
        ${this.heading || this.description
          ? html`
              <div part="header" class="header">
                ${this.heading ? html`<h2>${this.heading}</h2>` : nothing}
                ${this.description ? html`<p class="desc">${this.description}</p>` : nothing}
              </div>
            `
          : nothing}
        <div part="items" class="items"><slot></slot></div>
      </section>
    `;
  }
}

registerElement('lui-settings-section', LuiSettingsSection);
declare global { interface HTMLElementTagNameMap { 'lui-settings-section': LuiSettingsSection; } }
