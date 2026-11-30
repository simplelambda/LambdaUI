import { css, html, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import { SelectionIndicatorController } from '../../primitives/selection-indicator/index.js';
import type { LuiTabPanel } from '../tab-panel/lui-tab-panel.js';

export class LuiTabs extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; min-width: 0; }
      .tablist {
        position: relative;
        display: flex;
        align-items: center;
        gap: var(--lui-space-1);
        overflow-x: auto;
        border-bottom: 1px solid var(--lui-border);
      }
      .indicator {
        position: absolute;
        top: 0;
        left: 0;
        pointer-events: none;
        opacity: 0;
        will-change: transform, width;
      }
      .indicator::after {
        content: '';
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        height: 2px;
        background: var(--lui-accent);
        border-radius: 2px 2px 0 0;
      }
      .indicator[data-ready] {
        transition:
          transform var(--lui-duration-indicator) var(--lui-ease-indicator),
          width var(--lui-duration-indicator) var(--lui-ease-indicator),
          opacity var(--lui-duration-fast) var(--lui-ease-standard);
      }
      button {
        position: relative;
        z-index: 1;
        height: 2.375rem;
        padding: 0 var(--lui-space-3);
        border: 0;
        background: transparent;
        color: var(--lui-text-secondary);
        font: inherit;
        font-size: var(--lui-text-sm);
        font-weight: var(--lui-font-weight-medium);
        white-space: nowrap;
        cursor: pointer;
        transition: color var(--lui-duration-fast) var(--lui-ease-standard);
      }
      button:hover:not(:disabled) { color: var(--lui-text-primary); }
      button[aria-selected='true'] { color: var(--lui-accent-text); }
      button:focus-visible { ${focusRingMixin} outline-offset: -2px; }
      button:disabled { color: var(--lui-disabled-text); cursor: not-allowed; }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) label = 'Tabs';
  @state() private _panels: LuiTabPanel[] = [];
  private _observer?: MutationObserver;
  private _indicator = new SelectionIndicatorController(this, {
    container: () => this.shadowRoot?.querySelector<HTMLElement>('.tablist') ?? null,
    indicator: () => this.shadowRoot?.querySelector<HTMLElement>('.indicator') ?? null,
    activeItem: () => this.shadowRoot?.querySelector<HTMLElement>('button[aria-selected="true"]') ?? null,
    orientation: () => 'horizontal',
  });

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncPanels();
    if (typeof MutationObserver !== 'undefined') {
      this._observer = new MutationObserver(() => this.syncPanels());
      this._observer.observe(this, {
        childList: true,
        attributes: true,
        subtree: true,
        attributeFilter: ['label', 'disabled', 'value'],
      });
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observer?.disconnect();
    this._observer = undefined;
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value')) {
      this.updateActivePanels();
    }
    this._indicator.scheduleSync();
  }

  private syncPanels = (): void => {
    this._panels = Array.from(this.querySelectorAll(':scope > lui-tab-panel')) as LuiTabPanel[];
    const valid = this._panels.some((p) => p.value === this.value && !p.disabled);
    if (!valid) {
      const first = this._panels.find((p) => !p.disabled);
      if (first) this.value = first.value;
    }
    this.updateActivePanels();
    this.requestUpdate();
  };

  private updateActivePanels(): void {
    for (const p of this._panels) {
      const isActive = p.value === this.value;
      p.active = isActive;
      p.toggleAttribute('active', isActive);
      if (p.label && !p.getAttribute('aria-label')) {
        p.setAttribute('aria-label', p.label);
      }
    }
  }

  private select(val: string): void {
    if (this.value === val) return;
    this.value = val;
    this.updateActivePanels();
    this.emit('lui-change', { value: val });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const enabled = this._panels.filter((p) => !p.disabled);
    if (enabled.length < 2) return;
    const cur = enabled.findIndex((p) => p.value === this.value);
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (cur + 1 + enabled.length) % enabled.length;
    else if (e.key === 'ArrowLeft') nextIdx = (cur - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = enabled.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = enabled[nextIdx]!;
      this.select(target.value);
      this.shadowRoot?.querySelector<HTMLButtonElement>(`button[data-val="${CSS.escape(target.value)}"]`)?.focus();
    }
  };

  override render() {
    return html`
      <div part="tablist" class="tablist" role="tablist" aria-label=${this.label} @keydown=${this.handleKeyDown}>
        <span part="indicator" class="indicator" aria-hidden="true"></span>
        ${this._panels.map((p) => {
          const selected = p.value === this.value;
          return html`
            <button
              part="tab"
              type="button"
              role="tab"
              data-val=${p.value}
              tabindex=${selected && !p.disabled ? 0 : -1}
              aria-selected=${selected ? 'true' : 'false'}
              ?disabled=${p.disabled}
              @click=${() => this.select(p.value)}
            >
              ${p.label || p.value}
            </button>
          `;
        })}
      </div>
      <slot @slotchange=${this.syncPanels}></slot>
    `;
  }
}

registerElement('lui-tabs', LuiTabs);
declare global { interface HTMLElementTagNameMap { 'lui-tabs': LuiTabs; } }
