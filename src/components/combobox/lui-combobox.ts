import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { LuiFormControl, registerElement, baseReset, uniqueId } from '../../core/index.js';
import { OverlayController } from '../../primitives/overlay/index.js';
import {
  findFirstEnabledIndex,
  findNextEnabledIndex,
  type ListboxOption,
} from '../../primitives/listbox/index.js';
import '../icon/lui-icon.js';

export class LuiCombobox extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; min-width: 0; }
      .field {
        display: flex;
        align-items: center;
        gap: var(--lui-space-2);
        height: var(--lui-control-height-md);
        padding-inline: var(--lui-control-px-md);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-md);
      }
      .field:focus-within:not(.disabled) {
        border-color: var(--lui-border-focus);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--lui-focus-ring-color) 28%, transparent);
      }
      .field.disabled { background: var(--lui-disabled-bg); border-color: var(--lui-disabled-border); color: var(--lui-disabled-text); }
      input {
        flex: 1 1 auto;
        min-width: 0;
        border: 0;
        background: transparent;
        color: var(--lui-text-primary);
        font: inherit;
        font-size: var(--lui-text-sm);
        outline: none;
      }
      input::placeholder { color: var(--lui-text-muted); }
      .listbox {
        z-index: var(--lui-z-dropdown);
        overflow-y: auto;
        padding: var(--lui-space-1);
        background: var(--lui-surface-overlay);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        box-shadow: var(--lui-shadow-md);
      }
      .option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--lui-space-1-5) var(--lui-space-2);
        border-radius: var(--lui-radius-sm);
        font-size: var(--lui-text-sm);
        cursor: pointer;
      }
      .option:hover:not([aria-disabled='true']),
      .option.active { background: var(--lui-surface-hover); }
      .option[aria-selected='true'] { background: var(--lui-accent-subtle); color: var(--lui-accent-text); font-weight: var(--lui-font-weight-medium); }
      .option[aria-disabled='true'] { color: var(--lui-disabled-text); cursor: not-allowed; }
      .empty { padding: var(--lui-space-3); text-align: center; font-size: var(--lui-text-sm); color: var(--lui-text-muted); }
    `,
  ];

  @property({ type: Array }) options: ListboxOption[] = [];
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) placeholder = 'Search options…';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, attribute: 'empty-message' }) emptyMessage = 'No matching options';

  @state() private _open = false;
  @state() private _query = '';
  @state() private _activeIndex = 0;

  @query('.field') private _anchor?: HTMLElement;
  @query('.listbox') private _listbox?: HTMLElement;
  private _listboxId = uniqueId('lui-combo');
  private _overlay = new OverlayController(this);

  private get filtered(): ListboxOption[] {
    const q = this._query.trim().toLowerCase();
    if (!q) return this.options;
    return this.options.filter((o) => o.label.toLowerCase().includes(q));
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') && !this._open) {
      const match = this.options.find((o) => o.value === this.value);
      if (match) this._query = match.label;
      this.setFormValue(this.isDisabled ? null : this.value);
    }
    if (changed.has('_open')) {
      if (this._open && this._anchor && this._listbox) {
        this._overlay.attach(this._anchor, this._listbox, {
          placement: 'bottom-start',
          matchWidth: true,
          onClose: () => { this._open = false; },
        });
      } else if (!this._open) {
        this._overlay.detach(false);
      }
    }
  }

  private selectOption(opt: ListboxOption): void {
    if (opt.disabled || this.isDisabled) return;
    this.value = opt.value;
    this._query = opt.label;
    this._open = false;
    this.setFormValue(this.value);
    this.emit('lui-change', { value: opt.value, option: opt });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const list = this.filtered;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this._open) this._open = true;
      else this._activeIndex = findNextEnabledIndex(list, this._activeIndex, 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this._open) this._activeIndex = findNextEnabledIndex(list, this._activeIndex, -1);
    } else if (e.key === 'Enter' && this._open) {
      e.preventDefault();
      const opt = list[this._activeIndex];
      if (opt && !opt.disabled) this.selectOption(opt);
    } else if (e.key === 'Escape' && this._open) {
      this._open = false;
    }
  };

  override render() {
    const list = this.filtered;
    return html`
      <div class="field ${this.isDisabled ? 'disabled' : ''}">
        <lui-icon name="search" size="sm" style="color: var(--lui-text-muted)"></lui-icon>
        <input
          part="input"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded=${this._open ? 'true' : 'false'}
          aria-controls=${this._listboxId}
          aria-label=${this.label || this.placeholder}
          placeholder=${this.placeholder}
          .value=${live(this._query)}
          ?disabled=${this.isDisabled}
          @focus=${() => { if (!this.isDisabled) this._open = true; }}
          @input=${(e: Event) => {
            this._query = (e.target as HTMLInputElement).value;
            this._open = true;
            this._activeIndex = findFirstEnabledIndex(this.filtered);
          }}
          @keydown=${this.handleKeyDown}
        />
        <lui-icon name="chevrons-up-down" size="xs" style="color: var(--lui-text-muted)"></lui-icon>
      </div>
      ${this._open
        ? html`
            <div part="listbox" id=${this._listboxId} class="listbox" role="listbox">
              ${list.length === 0
                ? html`<div class="empty">${this.emptyMessage}</div>`
                : list.map(
                    (opt, idx) => html`
                      <div
                        class="option ${idx === this._activeIndex ? 'active' : ''}"
                        role="option"
                        aria-selected=${opt.value === this.value ? 'true' : 'false'}
                        aria-disabled=${opt.disabled ? 'true' : 'false'}
                        @mousedown=${(e: Event) => { e.preventDefault(); this.selectOption(opt); }}
                      >
                        <span>${opt.label}</span>
                        ${opt.value === this.value ? html`<lui-icon name="check" size="xs"></lui-icon>` : nothing}
                      </div>
                    `,
                  )}
            </div>
          `
        : nothing}
    `;
  }
}

registerElement('lui-combobox', LuiCombobox);
declare global { interface HTMLElementTagNameMap { 'lui-combobox': LuiCombobox; } }
