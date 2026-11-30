import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiPagination extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; }
      nav { display: inline-flex; align-items: center; gap: var(--lui-space-1); }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 2rem;
        height: 2rem;
        padding-inline: var(--lui-space-2);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-sm);
        background: var(--lui-surface);
        color: var(--lui-text-primary);
        font: inherit;
        font-size: var(--lui-text-xs);
        font-variant-numeric: tabular-nums;
        cursor: pointer;
      }
      button:hover:not(:disabled):not([aria-current='page']) { background: var(--lui-surface-hover); }
      button[aria-current='page'] {
        background: var(--lui-accent);
        border-color: var(--lui-accent);
        color: var(--lui-on-accent);
        font-weight: var(--lui-font-weight-semibold);
      }
      button:focus-visible { ${focusRingMixin} }
      button:disabled { color: var(--lui-disabled-text); background: var(--lui-disabled-bg); cursor: not-allowed; }
    `,
  ];

  @property({ type: Number, reflect: true }) page = 1;
  @property({ type: Number, reflect: true, attribute: 'total-pages' }) totalPages = 1;
  @property({ type: String, reflect: true }) label = 'Pagination';
  @property({ type: String, attribute: 'prev-label' }) prevLabel = 'Previous page';
  @property({ type: String, attribute: 'next-label' }) nextLabel = 'Next page';

  private goTo(next: number): void {
    const clamped = Math.min(Math.max(1, this.totalPages), Math.max(1, next));
    if (clamped === this.page) return;
    this.page = clamped;
    this.emit('lui-change', { page: clamped });
  }

  override render() {
    const total = Math.max(1, this.totalPages);
    const current = Math.min(total, Math.max(1, this.page));
    const pages = Array.from({ length: total }, (_, i) => i + 1);
    return html`
      <nav part="nav" aria-label=${this.label}>
        <button type="button" aria-label=${this.prevLabel} ?disabled=${current <= 1} @click=${() => this.goTo(current - 1)}>
          <lui-icon name="chevron-left" size="xs"></lui-icon>
        </button>
        ${pages.map(
          (n) => html`
            <button
              type="button"
              aria-current=${n === current ? 'page' : nothing}
              @click=${() => this.goTo(n)}
            >
              ${n}
            </button>
          `,
        )}
        <button type="button" aria-label=${this.nextLabel} ?disabled=${current >= total} @click=${() => this.goTo(current + 1)}>
          <lui-icon name="chevron-right" size="xs"></lui-icon>
        </button>
      </nav>
    `;
  }
}

registerElement('lui-pagination', LuiPagination);
declare global { interface HTMLElementTagNameMap { 'lui-pagination': LuiPagination; } }
