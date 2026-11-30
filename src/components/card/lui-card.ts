import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiCard extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        min-width: 0;
        container-type: inline-size;
      }
      .base {
        display: flex;
        flex-direction: column;
        background: var(--lui-surface);
        color: var(--lui-text-primary);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
        overflow: hidden;
      }
      :host([elevated]) .base {
        background: var(--lui-surface-elevated);
        box-shadow: var(--lui-shadow-sm);
      }
      .header {
        padding: var(--lui-space-4) var(--lui-surface-padding);
        border-bottom: 1px solid var(--lui-border-subtle);
      }
      .body {
        padding: var(--lui-surface-padding);
        flex: 1 1 auto;
      }
      .footer {
        padding: var(--lui-space-3) var(--lui-surface-padding);
        border-top: 1px solid var(--lui-border-subtle);
        background: var(--lui-surface-subtle);
      }
      [hidden] {
        display: none;
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) elevated = false;
  @state() private _hasHeader = false;
  @state() private _hasFooter = false;

  private onHeaderSlot = (e: Event): void => {
    this._hasHeader = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };
  private onFooterSlot = (e: Event): void => {
    this._hasFooter = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  override render() {
    return html`
      <article part="base" class="base">
        <header part="header" class="header" ?hidden=${!this._hasHeader}>
          <slot name="header" @slotchange=${this.onHeaderSlot}></slot>
        </header>
        <div part="body" class="body">
          <slot></slot>
        </div>
        <footer part="footer" class="footer" ?hidden=${!this._hasFooter}>
          <slot name="footer" @slotchange=${this.onFooterSlot}></slot>
        </footer>
      </article>
    `;
  }
}

registerElement('lui-card', LuiCard);
declare global { interface HTMLElementTagNameMap { 'lui-card': LuiCard; } }
