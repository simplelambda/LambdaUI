import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import {
  LuiFormControl,
  registerElement,
  baseReset,
  focusRingMixin,
  uniqueId,
} from '../../core/index.js';
import { OverlayController } from '../../primitives/overlay/index.js';
import {
  findFirstEnabledIndex,
  findLastEnabledIndex,
  findNextEnabledIndex,
  findTypeaheadIndex,
  groupOptions,
  type ListboxOption,
} from '../../primitives/listbox/index.js';
import '../icon/lui-icon.js';
import '../spinner/lui-spinner.js';

export type SelectSize = 'sm' | 'md' | 'lg';

export class LuiSelect extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        --_height: var(--lui-control-height-md);
        --_px: var(--lui-control-px-md);
        --_font-size: var(--lui-text-sm);
      }
      :host([size='sm']) {
        --_height: var(--lui-control-height-sm);
        --_px: var(--lui-control-px-sm);
        --_font-size: var(--lui-text-xs);
      }
      :host([size='lg']) {
        --_height: var(--lui-control-height-lg);
        --_px: var(--lui-control-px-lg);
        --_font-size: var(--lui-text-md);
      }

      .hidden-slot {
        display: none;
      }

      .trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-2);
        width: 100%;
        height: var(--_height);
        padding-inline: var(--_px);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-md);
        color: var(--lui-text-primary);
        font: inherit;
        font-size: var(--_font-size);
        text-align: start;
        cursor: pointer;
        touch-action: manipulation;
        transition:
          border-color var(--lui-duration-fast) var(--lui-ease-standard),
          box-shadow var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .trigger:hover:not(:disabled) {
        border-color: var(--lui-text-muted);
      }
      .trigger:focus-visible {
        ${focusRingMixin}
        border-color: var(--lui-border-focus);
      }
      .trigger.invalid {
        border-color: var(--lui-danger);
      }
      .trigger:disabled {
        background: var(--lui-disabled-bg);
        border-color: var(--lui-disabled-border);
        color: var(--lui-disabled-text);
        cursor: not-allowed;
      }

      .value-text {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .value-text.placeholder {
        color: var(--lui-text-muted);
      }

      .chevron {
        color: var(--lui-text-muted);
        transition: transform var(--lui-duration-fast) var(--lui-ease-standard);
      }
      :host([open]) .chevron {
        transform: rotate(180deg);
      }

      .listbox {
        z-index: var(--lui-z-dropdown);
        overflow-y: auto;
        padding: var(--lui-space-1);
        background: var(--lui-surface-overlay);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        box-shadow: var(--lui-shadow-md);
        color: var(--lui-text-primary);
        overscroll-behavior: contain;
      }

      .group-label {
        padding: var(--lui-space-1-5) var(--lui-space-2);
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-semibold);
        color: var(--lui-text-muted);
      }

      .option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-2);
        padding: var(--lui-space-1-5) var(--lui-space-2);
        border-radius: var(--lui-radius-sm);
        font-size: var(--lui-text-sm);
        cursor: pointer;
        user-select: none;
      }
      .option:hover:not([aria-disabled='true']),
      .option.active {
        background: var(--lui-surface-hover);
      }
      .option[aria-selected='true'] {
        background: var(--lui-accent-subtle);
        color: var(--lui-accent-text);
        font-weight: var(--lui-font-weight-medium);
      }
      .option[aria-disabled='true'] {
        color: var(--lui-disabled-text);
        cursor: not-allowed;
      }
      .option-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .empty,
      .loading-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--lui-space-2);
        padding: var(--lui-space-3);
        font-size: var(--lui-text-sm);
        color: var(--lui-text-muted);
      }
    `,
  ];

  @property({ type: String, reflect: true })
  value = '';

  @property({ type: Array })
  options: ListboxOption[] = [];

  @property({ type: String, reflect: true })
  placeholder = 'Select an option…';

  @property({ type: String, reflect: true })
  size: SelectSize = 'md';

  @property({ type: String, reflect: true })
  label = '';

  @property({ type: Boolean, reflect: true })
  loading = false;

  @property({ type: Boolean, reflect: true })
  open = false;

  @property({ type: String, attribute: 'empty-message' })
  emptyMessage = 'No options available';

  @property({ type: String, attribute: 'loading-message' })
  loadingMessage = 'Loading…';

  @property({ type: String, attribute: 'required-message' })
  requiredMessage = 'This field is required.';

  @state()
  private _activeIndex = -1;

  @state()
  private _slottedOptions: ListboxOption[] = [];

  @query('.trigger')
  private _trigger?: HTMLButtonElement;

  @query('.listbox')
  private _listbox?: HTMLElement;

  private _listboxId = uniqueId('lui-listbox');
  private _overlay = new OverlayController(this);
  private _typeaheadBuffer = '';
  private _typeaheadTimer?: ReturnType<typeof setTimeout>;
  private _defaultValue = '';

  private get resolvedOptions(): ListboxOption[] {
    return this.options.length > 0 ? this.options : this._slottedOptions;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._defaultValue = this.value;
    this.syncSlottedOptions();
    this.syncFormState();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._typeaheadTimer) clearTimeout(this._typeaheadTimer);
  }

  private syncSlottedOptions = (): void => {
    const parsed: ListboxOption[] = [];
    for (const child of Array.from(this.children)) {
      if (child.tagName === 'OPTION') {
        const opt = child as HTMLOptionElement;
        parsed.push({
          value: opt.value,
          label: (opt.textContent ?? '').trim(),
          disabled: opt.disabled,
        });
      } else if (child.tagName === 'OPTGROUP') {
        const grp = child as HTMLOptGroupElement;
        for (const sub of Array.from(grp.children)) {
          if (sub.tagName === 'OPTION') {
            const opt = sub as HTMLOptionElement;
            parsed.push({
              value: opt.value,
              label: (opt.textContent ?? '').trim(),
              disabled: grp.disabled || opt.disabled,
              group: grp.label,
            });
          }
        }
      }
    }
    this._slottedOptions = parsed;
  };

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('open') && this.open) {
      const selectedIdx = this.resolvedOptions.findIndex(
        (o) => o.value === this.value && !o.disabled,
      );
      this._activeIndex =
        selectedIdx >= 0 ? selectedIdx : findFirstEnabledIndex(this.resolvedOptions);
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('required') || changed.has('disabled')) {
      this.syncFormState();
    }
    if (changed.has('_activeIndex') && this.open && this._activeIndex >= 0) {
      const activeEl = this.shadowRoot?.getElementById(`${this._listboxId}-opt-${this._activeIndex}`);
      activeEl?.scrollIntoView({ block: 'nearest' });
    }
    if (changed.has('open')) {
      if (this.open && this._trigger && this._listbox) {
        this._overlay.attach(this._trigger, this._listbox, {
          placement: 'bottom-start',
          matchWidth: true,
          onClose: () => this.hide(true),
        });
      } else if (!this.open) {
        this._overlay.detach(false);
      }
    }
  }

  private syncFormState(): void {
    this.setFormValue(this.isDisabled ? null : this.value);
    if (this.required && !this.value) {
      this.setValidity({ valueMissing: true }, this.requiredMessage, this._trigger);
    } else {
      this.setValidity({});
    }
  }

  override formResetCallback(): void {
    this.value = this._defaultValue;
    this.syncFormState();
  }

  override focus(options?: FocusOptions): void {
    this._trigger?.focus(options);
  }

  override blur(): void {
    this._trigger?.blur();
  }

  show(): void {
    if (this.isDisabled || this.open) return;
    this.open = true;
    this.emit('lui-open');
  }

  hide(restoreFocus = false): void {
    if (!this.open) return;
    this.open = false;
    this._overlay.detach(restoreFocus);
    this.emit('lui-close');
  }

  private selectOption(option: ListboxOption): void {
    if (option.disabled || this.isDisabled) return;
    const changed = this.value !== option.value;
    this.value = option.value;
    this.syncFormState();
    this.hide(true);
    if (changed) {
      this.emit('lui-change', { value: option.value, option });
    }
  }

  private handleTriggerClick = (): void => {
    if (this.isDisabled) return;
    if (this.open) this.hide(false);
    else this.show();
  };

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (this.isDisabled) return;
    const opts = this.resolvedOptions;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open) {
          this.show();
        } else {
          this._activeIndex = findNextEnabledIndex(opts, this._activeIndex, 1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open) {
          this.show();
        } else {
          this._activeIndex = findNextEnabledIndex(opts, this._activeIndex, -1);
        }
        break;
      case 'Home':
        if (this.open) {
          event.preventDefault();
          this._activeIndex = findFirstEnabledIndex(opts);
        }
        break;
      case 'End':
        if (this.open) {
          event.preventDefault();
          this._activeIndex = findLastEnabledIndex(opts);
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.open) {
          this.show();
        } else {
          const active = opts[this._activeIndex];
          if (active && !active.disabled) this.selectOption(active);
        }
        break;
      case 'Escape':
        if (this.open) {
          event.preventDefault();
          this.hide(true);
        }
        break;
      case 'Tab':
        if (this.open) this.hide(false);
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          this._typeaheadBuffer += event.key;
          if (this._typeaheadTimer) clearTimeout(this._typeaheadTimer);
          this._typeaheadTimer = setTimeout(() => {
            this._typeaheadBuffer = '';
          }, 500);
          const idx = findTypeaheadIndex(opts, this._typeaheadBuffer, this._activeIndex);
          if (idx >= 0) {
            this._activeIndex = idx;
            if (!this.open && opts[idx]) {
              this.selectOption(opts[idx]!);
            }
          }
        }
    }
  };

  override render() {
    const opts = this.resolvedOptions;
    const selected = opts.find((o) => o.value === this.value);
    const groups = groupOptions(opts);
    const activeOptionId =
      this.open && this._activeIndex >= 0 ? `${this._listboxId}-opt-${this._activeIndex}` : undefined;

    return html`
      <div class="hidden-slot">
        <slot @slotchange=${this.syncSlottedOptions}></slot>
      </div>
      <button
        part="trigger"
        class="trigger ${this.invalid ? 'invalid' : ''}"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded=${this.open ? 'true' : 'false'}
        aria-controls=${this._listboxId}
        aria-activedescendant=${activeOptionId ?? nothing}
        aria-label=${this.label || nothing}
        aria-invalid=${this.invalid ? 'true' : nothing}
        ?disabled=${this.isDisabled}
        @click=${this.handleTriggerClick}
        @keydown=${this.handleKeyDown}
      >
        <span class="value-text ${selected ? '' : 'placeholder'}">
          ${selected ? selected.label : this.placeholder}
        </span>
        <lui-icon class="chevron" name="chevron-down" size="sm"></lui-icon>
      </button>

      ${this.open
        ? html`
            <div
              part="listbox"
              id=${this._listboxId}
              class="listbox"
              role="listbox"
              aria-label=${this.label || this.placeholder}
            >
              ${this.loading
                ? html`
                    <div class="loading-row">
                      <lui-spinner size="sm" label=${this.loadingMessage}></lui-spinner>
                      <span>${this.loadingMessage}</span>
                    </div>
                  `
                : opts.length === 0
                  ? html`<div class="empty">${this.emptyMessage}</div>`
                  : groups.map(
                      (g) => html`
                        ${g.group ? html`<div class="group-label">${g.group}</div>` : nothing}
                        ${g.items.map(({ option, index }) => {
                          const isSelected = option.value === this.value;
                          const isActive = index === this._activeIndex;
                          return html`
                            <div
                              part="option"
                              id=${`${this._listboxId}-opt-${index}`}
                              class="option ${isActive ? 'active' : ''}"
                              role="option"
                              aria-selected=${isSelected ? 'true' : 'false'}
                              aria-disabled=${option.disabled ? 'true' : 'false'}
                              @mouseenter=${() => {
                                if (!option.disabled) this._activeIndex = index;
                              }}
                              @click=${() => this.selectOption(option)}
                            >
                              <span class="option-label">${option.label}</span>
                              ${isSelected
                                ? html`<lui-icon name="check" size="xs"></lui-icon>`
                                : nothing}
                            </div>
                          `;
                        })}
                      `,
                    )}
            </div>
          `
        : nothing}
    `;
  }
}

registerElement('lui-select', LuiSelect);

declare global {
  interface HTMLElementTagNameMap {
    'lui-select': LuiSelect;
  }
}
