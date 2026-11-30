import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import '../icon/lui-icon.js';
import '../heading/lui-heading.js';
import '../text/lui-text.js';

export class LuiEmptyState extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      .base {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: var(--lui-space-3);
        padding: var(--lui-space-10) var(--lui-space-6);
        border: 1px dashed var(--lui-border-strong);
        border-radius: var(--lui-radius-lg);
        background: var(--lui-surface);
      }
      .icon-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 3rem;
        height: 3rem;
        border-radius: var(--lui-radius-full);
        background: var(--lui-surface-subtle);
        color: var(--lui-text-muted);
      }
      .desc { max-width: 44ch; }
      .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--lui-space-2); margin-top: var(--lui-space-1); }
    `,
  ];

  @property({ type: String, reflect: true }) icon = 'folder';
  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, reflect: true }) description = '';

  override render() {
    return html`
      <div part="base" class="base">
        ${this.icon ? html`<div class="icon-wrap"><lui-icon name=${this.icon} size="xl"></lui-icon></div>` : nothing}
        ${this.heading ? html`<lui-heading level="3" size="lg" align="center">${this.heading}</lui-heading>` : nothing}
        ${this.description ? html`<lui-text class="desc" size="sm" tone="secondary" align="center">${this.description}</lui-text>` : nothing}
        <slot></slot>
        <div class="actions"><slot name="actions"></slot></div>
      </div>
    `;
  }
}

registerElement('lui-empty-state', LuiEmptyState);
declare global { interface HTMLElementTagNameMap { 'lui-empty-state': LuiEmptyState; } }
