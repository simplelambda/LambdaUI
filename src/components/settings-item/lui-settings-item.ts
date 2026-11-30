import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiSettingsItem extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-4);
        padding: var(--lui-space-4);
      }
      @media (max-width: 36rem) {
        .row {
          flex-direction: column;
          align-items: stretch;
        }
      }
      .leading {
        display: flex;
        align-items: flex-start;
        gap: var(--lui-space-3);
        min-width: 0;
        flex: 1 1 auto;
      }
      .icon-box {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        flex-shrink: 0;
        border-radius: var(--lui-radius-md);
        background: var(--lui-surface-subtle);
        color: var(--lui-text-secondary);
      }
      .text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .label {
        font-size: var(--lui-text-sm);
        font-weight: var(--lui-font-weight-medium);
        color: var(--lui-text-primary);
      }
      .desc {
        font-size: var(--lui-text-xs);
        color: var(--lui-text-muted);
      }
      .control {
        display: flex;
        align-items: center;
        gap: var(--lui-space-2);
        flex-shrink: 0;
      }
    `,
  ];

  @property({ type: String, reflect: true }) icon = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) description = '';
  @query('slot') private _slot?: HTMLSlotElement;

  protected override updated(changed: PropertyValues): void {
    if (changed.has('label')) this.syncControlLabels();
  }

  private syncControlLabels = (): void => {
    if (!this.label) return;
    const nodes = this._slot?.assignedElements({ flatten: true }) ?? [];
    for (const el of nodes) {
      const tag = el.tagName.toLowerCase();
      if (tag.startsWith('lui-')) {
        if (!el.getAttribute('label') && !(el.textContent ?? '').trim()) {
          el.setAttribute('label', this.label);
        }
      } else if (!el.getAttribute('aria-label')) {
        el.setAttribute('aria-label', this.label);
      }
    }
  };

  override render() {
    return html`
      <div part="base" class="row">
        <div class="leading">
          ${this.icon
            ? html`<span class="icon-box" aria-hidden="true"><lui-icon name=${this.icon} size="sm"></lui-icon></span>`
            : nothing}
          <div class="text">
            ${this.label ? html`<div part="label" class="label">${this.label}</div>` : nothing}
            ${this.description ? html`<div part="description" class="desc">${this.description}</div>` : nothing}
          </div>
        </div>
        <div part="control" class="control"><slot @slotchange=${this.syncControlLabels}></slot></div>
      </div>
    `;
  }
}

registerElement('lui-settings-item', LuiSettingsItem);
declare global { interface HTMLElementTagNameMap { 'lui-settings-item': LuiSettingsItem; } }
