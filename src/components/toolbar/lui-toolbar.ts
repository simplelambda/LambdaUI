import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export class LuiToolbar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      .bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--lui-space-2);
        padding: var(--lui-space-2) var(--lui-space-3);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
      }
      :host([orientation='vertical']) .bar {
        flex-direction: column;
        align-items: stretch;
        width: fit-content;
      }
      .cluster { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--lui-space-2); }
      .end { margin-inline-start: auto; display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--lui-space-2); }
      :host([orientation='vertical']) .end { margin-inline-start: 0; margin-top: auto; flex-direction: column; }
    `,
  ];

  @property({ type: String, reflect: true }) label = 'Toolbar';
  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';

  private handleKeyDown = (e: KeyboardEvent): void => {
    const isVert = this.orientation === 'vertical';
    const nextKey = isVert ? 'ArrowDown' : 'ArrowRight';
    const prevKey = isVert ? 'ArrowUp' : 'ArrowLeft';
    if (e.key !== nextKey && e.key !== prevKey && e.key !== 'Home' && e.key !== 'End') return;

    const focusables = Array.from(
      this.querySelectorAll<HTMLElement>(
        'lui-button:not([disabled]), lui-icon-button:not([disabled]), lui-toggle-button:not([disabled]), lui-cycle-button:not([disabled]), button:not(:disabled), a[href]',
      ),
    );
    if (focusables.length < 2) return;
    const idx = focusables.findIndex((el) => el === document.activeElement || el.contains(document.activeElement));
    if (idx < 0) return;

    e.preventDefault();
    let targetIdx = idx;
    if (e.key === nextKey) targetIdx = (idx + 1) % focusables.length;
    else if (e.key === prevKey) targetIdx = (idx - 1 + focusables.length) % focusables.length;
    else if (e.key === 'Home') targetIdx = 0;
    else if (e.key === 'End') targetIdx = focusables.length - 1;
    focusables[targetIdx]?.focus();
  };

  override render() {
    return html`
      <div
        part="base"
        class="bar"
        role="toolbar"
        aria-label=${this.label}
        aria-orientation=${this.orientation}
        @keydown=${this.handleKeyDown}
      >
        <div class="cluster"><slot></slot></div>
        <div class="end"><slot name="end"></slot></div>
      </div>
    `;
  }
}

registerElement('lui-toolbar', LuiToolbar);
declare global { interface HTMLElementTagNameMap { 'lui-toolbar': LuiToolbar; } }
