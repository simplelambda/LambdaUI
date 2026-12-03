import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { baseReset, focusRingMixin, LuiElement, registerElement } from '../../core/index.js';
import { listIcons, getIcon, onIconsChange } from '../../foundations/icons/index.js';
import { searchIcons, type IconCatalogEntry } from '../../foundations/icons/search.js';
import '../icon/lui-icon.js';

const pageSize = 24;

export class LuiIconPicker extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; min-inline-size: 0; }
      .base {
        display: grid;
        gap: var(--lui-space-3);
        padding: var(--lui-space-4);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        background: var(--lui-surface);
        color: var(--lui-text-primary);
      }
      .filters, .current, .navigation {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--lui-space-2);
      }
      .filters label { display: grid; min-inline-size: 0; flex: 1 1 10rem; gap: var(--lui-space-1); }
      label, output, .current { font-size: var(--lui-text-sm); }
      button, input, select {
        font: inherit;
        color: inherit;
        background: var(--lui-surface);
        border: 1px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-sm);
        min-block-size: var(--lui-control-height-md);
        padding-inline: var(--lui-space-2);
      }
      :is(button, input, select):focus-visible { ${focusRingMixin} }
      input, select { inline-size: 100%; }
      button:not([aria-disabled='true']) { cursor: pointer; }
      button:hover:not([aria-disabled='true']) { background: var(--lui-surface-hover); }
      button[aria-disabled='true'] { color: var(--lui-text-secondary); }
      .current { justify-content: space-between; }
      .current span { display: inline-flex; gap: var(--lui-space-2); align-items: center; overflow-wrap: anywhere; }
      .results {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 7rem), 1fr));
        gap: var(--lui-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .results button {
        display: grid;
        justify-items: center;
        align-content: center;
        gap: var(--lui-space-1);
        inline-size: 100%;
        min-block-size: var(--lui-control-height-lg);
        block-size: 100%;
        padding: var(--lui-space-2);
        font-size: var(--lui-text-xs);
        overflow-wrap: anywhere;
      }
      .results button[aria-pressed='true'] {
        border-color: var(--lui-accent-border);
        color: var(--lui-accent-text);
        background: var(--lui-accent-subtle);
      }
      .navigation { justify-content: space-between; }
      .pages { display: flex; flex-wrap: wrap; gap: var(--lui-space-2); }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: Array }) catalog: readonly IconCatalogEntry[] = [];
  @property({ type: Object, attribute: 'category-labels' }) categoryLabels: Readonly<Record<string, string>> = {};
  @property({ type: String, attribute: 'search-label' }) searchLabel = 'Search icons';
  @property({ type: String, attribute: 'category-label' }) categoryLabel = 'Category';
  @property({ type: String, attribute: 'all-categories-label' }) allCategoriesLabel = 'All categories';
  @property({ type: String, attribute: 'results-label' }) resultsLabel = 'Icon results';
  @property({ type: String, attribute: 'empty-label' }) emptyLabel = 'No icons found';
  @property({ type: String, attribute: 'no-selection-label' }) noSelectionLabel = 'No icon selected';
  @property({ type: String, attribute: 'clear-label' }) clearLabel = 'Clear selection';
  @property({ type: String, attribute: 'previous-label' }) previousLabel = 'Previous';
  @property({ type: String, attribute: 'next-label' }) nextLabel = 'Next';

  @state() private queryText = '';
  @state() private category = '';
  @state() private page = 0;
  @state() private activeIndex = 0;
  @state() private registered: readonly IconCatalogEntry[] = [];

  private unsubscribe?: () => void;
  private entries: readonly IconCatalogEntry[] = [];
  private categories: readonly string[] = [];
  private results: readonly IconCatalogEntry[] = [];
  private previewKey = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncRegistered();
    this.unsubscribe = onIconsChange(this.syncRegistered);
  }

  override disconnectedCallback(): void {
    this.unsubscribe?.();
    this.previewKey = '';
    this.requestUpdate();
    super.disconnectedCallback();
  }

  private syncRegistered = (): void => {
    if (this.catalog?.length) return;
    this.registered = listIcons().map((id) => ({ id, name: id }));
  };

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('catalog') && !this.catalog?.length) this.syncRegistered();
    const source = this.catalog?.length ? this.catalog : this.registered;
    if (source !== this.entries) {
      this.entries = source;
      this.categories = [...new Set(source.flatMap((entry) => entry.categories ?? []))].sort();
      if (!this.categories.includes(this.category)) this.category = '';
    }
    const queryChanged = changed.has('catalog') || changed.has('queryText')
      || changed.has('category') || changed.has('registered');
    if (queryChanged) {
      this.results = searchIcons(source, this.queryText, this.category);
      this.page = 0;
      this.activeIndex = 0;
    }
  }

  protected override updated(): void {
    if (!this.catalog?.length) return;
    const ids = [...new Set([this.value, ...this.pageEntries().map(({ id }) => id)].filter(Boolean))];
    const key = JSON.stringify(ids);
    if (this.previewKey === key) return;
    this.previewKey = key;
    const names = ids.filter((id) => !getIcon(id));
    if (names.length) this.emit('lui-preview-request', { names });
  }

  private pageEntries(): readonly IconCatalogEntry[] {
    return this.results.slice(this.page * pageSize, (this.page + 1) * pageSize);
  }

  private select(value: string): void {
    if (this.value === value) return;
    this.value = value;
    this.emit('lui-change', { value });
  }

  private movePage(offset: number): void {
    const next = this.page + offset;
    if (next < 0 || next * pageSize >= this.results.length) return;
    this.page = next;
    this.activeIndex = 0;
  }

  private handleGridKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const list = event.currentTarget as HTMLElement;
    const buttons = Array.from(list.querySelectorAll('button'));
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = index + (this.isRtl ? -1 : 1); break;
      case 'ArrowLeft': next = index + (this.isRtl ? 1 : -1); break;
      case 'ArrowDown':
      case 'ArrowUp': {
        const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
        next = index + (event.key === 'ArrowDown' ? columns : -columns);
        break;
      }
      case 'Home': next = 0; break;
      case 'End': next = buttons.length - 1; break;
      default: return;
    }
    event.preventDefault();
    buttons[next]?.focus();
  }

  override render() {
    const current = this.entries.find(({ id }) => id === this.value);
    const count = this.results.length;
    return html`
      <div class="base" part="base">
        <div class="current" part="selection">
          <span>
            ${this.value ? html`<lui-icon name=${this.value} size="lg"></lui-icon>` : nothing}
            <output>${current?.name ?? (this.value || this.noSelectionLabel)}</output>
          </span>
          <button type="button" aria-disabled=${!this.value} @click=${() => this.select('')}>
            ${this.clearLabel}
          </button>
        </div>
        <div class="filters" part="filters">
          <label>
            ${this.searchLabel}
            <input type="search" name="icon-query" autocomplete="off" spellcheck="false"
              @input=${(event: Event) => { this.queryText = (event.target as HTMLInputElement).value; }} />
          </label>
          ${this.categories.length ? html`
            <label>
              ${this.categoryLabel}
              <select name="icon-category" .value=${this.category}
                @change=${(event: Event) => { this.category = (event.target as HTMLSelectElement).value; }}>
                <option value="">${this.allCategoriesLabel}</option>
                ${this.categories.map((id) => html`
                  <option value=${id} ?selected=${this.category === id}>${Object.hasOwn(this.categoryLabels ?? {}, id) ? this.categoryLabels[id] : id}</option>
                `)}
              </select>
            </label>
          ` : nothing}
        </div>
        <ul class="results" part="results" role="list" aria-label=${this.resultsLabel} @keydown=${this.handleGridKey}>
          ${repeat(this.pageEntries(), ({ id }) => id, (entry, index) => html`
            <li>
              <button type="button" part="option" tabindex=${index === this.activeIndex ? 0 : -1}
                aria-pressed=${this.value === entry.id} title=${entry.description || entry.id}
                @focus=${() => { this.activeIndex = index; }} @click=${() => this.select(entry.id)}>
                <lui-icon name=${entry.id} size="lg"></lui-icon>
                <span>${entry.name}</span>
              </button>
            </li>
          `)}
        </ul>
        <div class="navigation" part="pagination">
          <output>${count ? `${this.page * pageSize + 1}–${Math.min(count, (this.page + 1) * pageSize)} / ${count}` : this.emptyLabel}</output>
          ${count > pageSize ? html`
            <div class="pages">
              <button type="button" aria-disabled=${this.page === 0} @click=${() => this.movePage(-1)}>${this.previousLabel}</button>
              <button type="button" aria-disabled=${(this.page + 1) * pageSize >= count} @click=${() => this.movePage(1)}>${this.nextLabel}</button>
            </div>
          ` : nothing}
        </div>
      </div>
    `;
  }
}

registerElement('lui-icon-picker', LuiIconPicker);
declare global { interface HTMLElementTagNameMap { 'lui-icon-picker': LuiIconPicker; } }
