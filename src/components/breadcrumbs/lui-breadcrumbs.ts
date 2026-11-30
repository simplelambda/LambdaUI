import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  value?: string;
}

export class LuiBreadcrumbs extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      ol {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--lui-space-1-5);
        margin: 0;
        padding: 0;
        list-style: none;
        font-size: var(--lui-text-xs);
      }
      li { display: inline-flex; align-items: center; gap: var(--lui-space-1-5); }
      a, button {
        border: 0;
        padding: 0;
        background: transparent;
        color: var(--lui-text-secondary);
        font: inherit;
        text-decoration: none;
        cursor: pointer;
        border-radius: var(--lui-radius-xs);
      }
      a:hover, button:hover { color: var(--lui-text-primary); text-decoration: underline; }
      a:focus-visible, button:focus-visible { ${focusRingMixin} }
      .current { color: var(--lui-text-primary); font-weight: var(--lui-font-weight-medium); }
      .sep { color: var(--lui-text-muted); }
    `,
  ];

  @property({ type: Array }) items: BreadcrumbItem[] = [];
  @property({ type: String, reflect: true }) label = 'Breadcrumb';

  private onItemClick(e: Event, item: BreadcrumbItem, index: number): void {
    const ev = this.emit('lui-navigate', { item, index }, { cancelable: true });
    if (ev.defaultPrevented) e.preventDefault();
  }

  override render() {
    return html`
      <nav part="nav" aria-label=${this.label}>
        <ol>
          ${this.items.map((item, idx) => {
            const isLast = idx === this.items.length - 1;
            return html`
              <li>
                ${isLast
                  ? html`<span class="current" aria-current="page">${item.label}</span>`
                  : item.href
                    ? html`<a href=${item.href} @click=${(e: Event) => this.onItemClick(e, item, idx)}>${item.label}</a>`
                    : html`<button type="button" @click=${(e: Event) => this.onItemClick(e, item, idx)}>${item.label}</button>`}
                ${!isLast ? html`<lui-icon class="sep" name="chevron-right" size="xs"></lui-icon>` : nothing}
              </li>
            `;
          })}
        </ol>
      </nav>
    `;
  }
}

registerElement('lui-breadcrumbs', LuiBreadcrumbs);
declare global { interface HTMLElementTagNameMap { 'lui-breadcrumbs': LuiBreadcrumbs; } }
