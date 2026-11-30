import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import type { ActionSize } from '../../primitives/action/index.js';
import { SelectionIndicatorController } from '../../primitives/selection-indicator/index.js';

export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export class LuiSegmentedControl extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        --_h: var(--lui-control-height-md);
        --_font: var(--lui-text-sm);
      }
      :host([size='sm']) { --_h: var(--lui-control-height-sm); --_font: var(--lui-text-xs); }
      :host([size='lg']) { --_h: var(--lui-control-height-lg); --_font: var(--lui-text-md); }
      .track {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        height: var(--_h);
        padding: 3px;
        background: var(--lui-surface-subtle);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
      }
      .indicator {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 0;
        pointer-events: none;
        border-radius: var(--lui-radius-sm);
        background: var(--lui-surface);
        box-shadow: var(--lui-shadow-xs);
        opacity: 0;
        will-change: transform, width;
      }
      .indicator[data-ready] {
        transition:
          transform var(--lui-duration-indicator) var(--lui-ease-indicator),
          width var(--lui-duration-indicator) var(--lui-ease-indicator),
          height var(--lui-duration-indicator) var(--lui-ease-indicator),
          opacity var(--lui-duration-fast) var(--lui-ease-standard);
      }
      button {
        position: relative;
        z-index: 1;
        height: 100%;
        padding-inline: var(--lui-space-3);
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-secondary);
        font: inherit;
        font-size: var(--_font);
        font-weight: var(--lui-font-weight-medium);
        cursor: pointer;
        white-space: nowrap;
        transition: color var(--lui-duration-fast) var(--lui-ease-standard);
      }
      button:hover:not(:disabled):not([aria-checked='true']) {
        color: var(--lui-text-primary);
      }
      button[aria-checked='true'] {
        color: var(--lui-text-primary);
      }
      button:focus-visible { ${focusRingMixin} }
      button:disabled { color: var(--lui-disabled-text); cursor: not-allowed; }
    `,
  ];

  @property({ type: Array }) options: SegmentedOption[] = [];
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) size: ActionSize = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;

  private _indicator = new SelectionIndicatorController(this, {
    container: () => this.shadowRoot?.querySelector<HTMLElement>('.track') ?? null,
    indicator: () => this.shadowRoot?.querySelector<HTMLElement>('.indicator') ?? null,
    activeItem: () => this.shadowRoot?.querySelector<HTMLElement>('button[aria-checked="true"]') ?? null,
    orientation: () => 'horizontal',
  });

  protected override updated(_changed: PropertyValues): void {
    this._indicator.scheduleSync();
  }

  private select(val: string): void {
    if (this.disabled || this.value === val) return;
    this.value = val;
    this.emit('lui-change', { value: val });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.disabled) return;
    const enabled = this.options.filter((o) => !o.disabled);
    if (enabled.length === 0) return;
    const cur = enabled.findIndex((o) => o.value === this.value);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = enabled[(cur + 1 + enabled.length) % enabled.length]!;
      this.select(next.value);
      this.shadowRoot?.querySelector<HTMLButtonElement>(`button[data-val="${CSS.escape(next.value)}"]`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = enabled[(cur - 1 + enabled.length) % enabled.length]!;
      this.select(prev.value);
      this.shadowRoot?.querySelector<HTMLButtonElement>(`button[data-val="${CSS.escape(prev.value)}"]`)?.focus();
    }
  };

  override render() {
    const activeVal = this.value || this.options.find((o) => !o.disabled)?.value || '';
    return html`
      <div part="base" class="track" role="radiogroup" aria-label=${this.label || nothing} @keydown=${this.handleKeyDown}>
        <span part="indicator" class="indicator" aria-hidden="true"></span>
        ${this.options.map((opt) => {
          const checked = opt.value === activeVal;
          const isDis = this.disabled || Boolean(opt.disabled);
          return html`
            <button
              part="segment"
              type="button"
              role="radio"
              data-val=${opt.value}
              tabindex=${checked && !isDis ? 0 : -1}
              aria-checked=${checked ? 'true' : 'false'}
              ?disabled=${isDis}
              @click=${() => this.select(opt.value)}
            >
              ${opt.label}
            </button>
          `;
        })}
      </div>
    `;
  }
}

registerElement('lui-segmented-control', LuiSegmentedControl);
declare global { interface HTMLElementTagNameMap { 'lui-segmented-control': LuiSegmentedControl; } }
