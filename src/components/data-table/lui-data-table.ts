import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import type { ActionTone } from '../../primitives/action/index.js';
import '../checkbox/lui-checkbox.js';
import '../icon/lui-icon.js';
import '../icon-button/lui-icon-button.js';
import '../spinner/lui-spinner.js';
import '../alert/lui-alert.js';

export interface DataTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'start' | 'center' | 'end';
  width?: string;
  render?: (row: Record<string, unknown>) => unknown;
}

export interface DataTableAction {
  id: string;
  label: string;
  icon?: string;
  tone?: ActionTone;
}

export class LuiDataTable extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; min-width: 0; }
      .wrapper {
        width: 100%;
        overflow-x: auto;
        background: var(--lui-surface);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--lui-text-sm);
        text-align: start;
      }
      caption {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      thead th {
        padding: var(--lui-space-2-5, 0.625rem) var(--lui-space-3);
        background: var(--lui-surface-subtle);
        border-bottom: 1px solid var(--lui-border);
        color: var(--lui-text-secondary);
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-semibold);
        white-space: nowrap;
      }
      :host([sticky-header]) thead th {
        position: sticky;
        top: 0;
        z-index: 1;
      }
      tbody td {
        padding: var(--lui-space-2-5, 0.625rem) var(--lui-space-3);
        border-bottom: 1px solid var(--lui-border-subtle);
        color: var(--lui-text-primary);
        vertical-align: middle;
        font-variant-numeric: tabular-nums;
        transition: background-color var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      tbody tr:last-child td { border-bottom: 0; }
      tbody tr:hover td { background: var(--lui-surface-hover); }
      tbody tr.selected td { background: var(--lui-accent-subtle); }
      .sort-btn {
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-1);
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        border-radius: var(--lui-radius-xs);
      }
      .sort-btn:hover { color: var(--lui-text-primary); }
      .sort-btn:focus-visible { ${focusRingMixin} }
      .col-check { width: 2.5rem; }
      .col-actions { text-align: end; white-space: nowrap; }
      .actions-row { display: inline-flex; align-items: center; gap: var(--lui-space-1); }
      .state-cell {
        padding: var(--lui-space-8) var(--lui-space-4);
        text-align: center;
        color: var(--lui-text-muted);
      }
      .loading-wrap { display: inline-flex; align-items: center; gap: var(--lui-space-2); }
    `,
  ];

  @property({ type: Array }) columns: DataTableColumn[] = [];
  @property({ type: Array }) rows: Record<string, unknown>[] = [];
  @property({ type: String, attribute: 'row-key' }) rowKey = 'id';
  @property({ type: Boolean, reflect: true }) selectable = false;
  @property({ type: Array }) selectedKeys: string[] = [];
  @property({ type: String, reflect: true, attribute: 'sort-key' }) sortKey = '';
  @property({ type: String, reflect: true, attribute: 'sort-direction' }) sortDirection: 'asc' | 'desc' = 'asc';
  @property({ type: Array }) actions: DataTableAction[] = [];
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: Boolean, reflect: true, attribute: 'sticky-header' }) stickyHeader = false;
  @property({ type: String, reflect: true }) error = '';
  @property({ type: String, reflect: true }) caption = '';
  @property({ type: String, attribute: 'empty-message' }) emptyMessage = 'No records found';
  @property({ type: String, attribute: 'loading-message' }) loadingMessage = 'Loading data…';
  @property({ type: String, attribute: 'actions-label' }) actionsLabel = 'Actions';

  private keyOf(row: Record<string, unknown>, idx: number): string {
    const raw = row[this.rowKey];
    return raw !== undefined && raw !== null ? String(raw) : String(idx);
  }

  private toggleSort(col: DataTableColumn): void {
    if (!col.sortable) return;
    const nextDir: 'asc' | 'desc' =
      this.sortKey === col.key && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortKey = col.key;
    this.sortDirection = nextDir;
    this.emit('lui-sort-change', { key: col.key, direction: nextDir });
  }

  private toggleAll(checked: boolean): void {
    const next = checked ? this.rows.map((r, i) => this.keyOf(r, i)) : [];
    this.selectedKeys = next;
    this.emit('lui-selection-change', { selectedKeys: next });
  }

  private toggleRow(key: string, checked: boolean): void {
    const set = new Set(this.selectedKeys);
    if (checked) set.add(key);
    else set.delete(key);
    const next = [...set];
    this.selectedKeys = next;
    this.emit('lui-selection-change', { selectedKeys: next });
  }

  override render() {
    if (this.error) {
      return html`<lui-alert tone="danger">${this.error}</lui-alert>`;
    }

    const colSpan =
      this.columns.length + (this.selectable ? 1 : 0) + (this.actions.length > 0 ? 1 : 0);
    const allKeys = this.rows.map((r, i) => this.keyOf(r, i));
    const selectedSet = new Set(this.selectedKeys);
    const allSelected = allKeys.length > 0 && allKeys.every((k) => selectedSet.has(k));
    const someSelected = !allSelected && allKeys.some((k) => selectedSet.has(k));

    return html`
      <div part="wrapper" class="wrapper">
        <table part="table">
          ${this.caption ? html`<caption>${this.caption}</caption>` : nothing}
          <thead>
            <tr>
              ${this.selectable
                ? html`
                    <th class="col-check" scope="col">
                      <lui-checkbox
                        size="sm"
                        .checked=${allSelected}
                        .indeterminate=${someSelected}
                        @lui-change=${(e: CustomEvent<{ checked: boolean }>) => this.toggleAll(e.detail.checked)}
                      ></lui-checkbox>
                    </th>
                  `
                : nothing}
              ${this.columns.map((col) => {
                const isSorted = this.sortKey === col.key;
                const ariaSort = col.sortable
                  ? isSorted
                    ? this.sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                  : undefined;
                return html`
                  <th
                    scope="col"
                    style=${[col.align ? `text-align:${col.align}` : '', col.width ? `width:${col.width}` : ''].filter(Boolean).join(';')}
                    aria-sort=${ariaSort ?? nothing}
                  >
                    ${col.sortable
                      ? html`
                          <button type="button" class="sort-btn" @click=${() => this.toggleSort(col)}>
                            <span>${col.label}</span>
                            <lui-icon
                              name=${isSorted ? (this.sortDirection === 'asc' ? 'chevron-up' : 'chevron-down') : 'chevrons-up-down'}
                              size="xs"
                            ></lui-icon>
                          </button>
                        `
                      : col.label}
                  </th>
                `;
              })}
              ${this.actions.length > 0
                ? html`<th class="col-actions" scope="col">${this.actionsLabel}</th>`
                : nothing}
            </tr>
          </thead>
          <tbody>
            ${this.loading
              ? html`
                  <tr>
                    <td colspan=${colSpan} class="state-cell">
                      <span class="loading-wrap">
                        <lui-spinner size="sm" label=${this.loadingMessage}></lui-spinner>
                        <span>${this.loadingMessage}</span>
                      </span>
                    </td>
                  </tr>
                `
              : this.rows.length === 0
                ? html`
                    <tr>
                      <td colspan=${colSpan} class="state-cell">${this.emptyMessage}</td>
                    </tr>
                  `
                : this.rows.map((row, idx) => {
                    const key = this.keyOf(row, idx);
                    const isSel = selectedSet.has(key);
                    return html`
                      <tr class=${isSel ? 'selected' : ''}>
                        ${this.selectable
                          ? html`
                              <td class="col-check">
                                <lui-checkbox
                                  size="sm"
                                  .checked=${isSel}
                                  @lui-change=${(e: CustomEvent<{ checked: boolean }>) =>
                                    this.toggleRow(key, e.detail.checked)}
                                ></lui-checkbox>
                              </td>
                            `
                          : nothing}
                        ${this.columns.map(
                          (col) => html`
                            <td style=${col.align ? `text-align:${col.align}` : nothing}>
                              ${col.render ? col.render(row) : String(row[col.key] ?? '')}
                            </td>
                          `,
                        )}
                        ${this.actions.length > 0
                          ? html`
                              <td class="col-actions">
                                <span class="actions-row">
                                  ${this.actions.map(
                                    (act) => html`
                                      <lui-icon-button
                                        size="sm"
                                        variant="ghost"
                                        tone=${act.tone ?? 'neutral'}
                                        icon=${act.icon ?? 'more-horizontal'}
                                        label=${act.label}
                                        @click=${() =>
                                          this.emit('lui-row-action', {
                                            actionId: act.id,
                                            key,
                                            row,
                                          })}
                                      ></lui-icon-button>
                                    `,
                                  )}
                                </span>
                              </td>
                            `
                          : nothing}
                      </tr>
                    `;
                  })}
          </tbody>
        </table>
      </div>
    `;
  }
}

registerElement('lui-data-table', LuiDataTable);
declare global { interface HTMLElementTagNameMap { 'lui-data-table': LuiDataTable; } }
