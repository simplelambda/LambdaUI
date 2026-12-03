import { css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import { SelectionIndicatorController } from '../../primitives/selection-indicator/index.js';
import type { LuiSidebarItem } from '../sidebar-item/lui-sidebar-item.js';
import type { LuiSidebarGroup } from '../sidebar-group/lui-sidebar-group.js';
import '../icon-button/lui-icon-button.js';

export class LuiSidebar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        position: relative;
        display: flex;
        flex-shrink: 0;
        align-self: stretch;
        width: var(--_sidebar-w, var(--lui-sidebar-width, 15.5rem));
        height: 100%;
        min-height: 0;
        background: var(--lui-surface);
        border-inline-end: 1px solid var(--lui-border);
        transition: width var(--lui-duration-layout) var(--lui-ease-standard);
      }
      :host([position='end']) {
        border-inline-start: 1px solid var(--lui-border);
        border-inline-end: 0;
      }
      :host([data-resizing]) {
        transition: none;
        user-select: none;
      }
      :host([collapsed]) {
        width: var(--_sidebar-collapsed-w, var(--lui-sidebar-collapsed-width, 3.75rem));
      }
      aside {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-2);
        padding: var(--lui-space-3);
        border-bottom: 1px solid var(--lui-border-subtle);
        min-height: 3.25rem;
        flex-shrink: 0;
        overflow: hidden;
      }
      .header[hidden] { display: none; }
      :host([collapsed]) .header {
        justify-content: center;
        padding-inline: var(--lui-space-2);
      }
      .header-slot {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
      }
      .header-compact-slot { display: none; }
      :host([collapsed]) .header-slot { display: none; }
      :host([collapsed]) .header-compact-slot[data-has-content] { display: flex; align-items: center; justify-content: center; }

      .content {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: var(--lui-space-3);
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-4);
      }
      :host([collapsed]) .content {
        padding-inline: var(--lui-space-2);
      }

      /* Sliding selection indicator */
      .indicator {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 0;
        pointer-events: none;
        border-radius: var(--lui-radius-md);
        background: var(--lui-accent-subtle);
        opacity: 0;
        will-change: transform, width, height;
      }
      .indicator::before {
        content: '';
        position: absolute;
        inset-inline-start: 0;
        top: 22%;
        bottom: 22%;
        width: 3px;
        border-radius: var(--lui-radius-full);
        background: var(--lui-accent);
      }
      .indicator[data-ready] {
        transition:
          transform var(--lui-duration-indicator) var(--lui-ease-indicator),
          width var(--lui-duration-indicator) var(--lui-ease-indicator),
          height var(--lui-duration-indicator) var(--lui-ease-indicator),
          opacity var(--lui-duration-fast) var(--lui-ease-standard);
      }

      .footer {
        flex-shrink: 0;
        padding: var(--lui-space-3);
        border-top: 1px solid var(--lui-border-subtle);
      }
      .footer[hidden] { display: none; }
      :host([collapsed]) .footer {
        padding-inline: var(--lui-space-2);
      }

      /* Resize handle */
      .resizer {
        position: absolute;
        top: 0;
        bottom: 0;
        inset-inline-end: -3px;
        width: 6px;
        z-index: 5;
        cursor: col-resize;
        touch-action: none;
      }
      :host([position='end']) .resizer { inset-inline: -3px auto; }
      .resizer::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: 2px;
        width: 2px;
        background: transparent;
        transition: background-color var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      .resizer:hover::after,
      :host([position='end']) {
        border-inline-start: 1px solid var(--lui-border);
        border-inline-end: 0;
      }
      :host([data-resizing]) .resizer::after {
        background: var(--lui-accent);
      }
      .resizer:focus-visible {
        ${focusRingMixin}
      }
    `,
  ];

  @property({ type: String, reflect: true }) position: 'start' | 'end' = 'start';
  @property({ type: String, reflect: true }) value = '';
  @property({ type: Boolean, reflect: true }) collapsed = false;
  @property({ type: Boolean, reflect: true }) collapsible = false;
  @property({ type: Boolean, reflect: true }) resizable = false;
  @property({ type: Number, attribute: 'expanded-width' }) expandedWidth = 248;
  @property({ type: Number, attribute: 'collapsed-width' }) collapsedWidth = 60;
  @property({ type: Number, attribute: 'min-width' }) minWidth = 180;
  @property({ type: Number, attribute: 'max-width' }) maxWidth = 420;
  @property({ type: String, reflect: true }) label = 'Sidebar navigation';
  @property({ type: String, attribute: 'collapse-label' }) collapseLabel = 'Collapse sidebar';
  @property({ type: String, attribute: 'expand-label' }) expandLabel = 'Expand sidebar';
  @property({ type: String, attribute: 'resize-label' }) resizeLabel = 'Resize sidebar';

  @state() private _hasHeader = false;
  @state() private _hasCompactHeader = false;
  @state() private _hasFooter = false;

  private _observer?: MutationObserver;
  private _dragging = false;
  private _dragStartX = 0;
  private _dragStartWidth = 248;

  private _indicator = new SelectionIndicatorController(this, {
    container: () => this.shadowRoot?.querySelector<HTMLElement>('.content') ?? null,
    indicator: () => this.shadowRoot?.querySelector<HTMLElement>('.indicator') ?? null,
    activeItem: () => this.getOwnItems().find((i) => i.selected) ?? null,
    orientation: () => 'vertical',
  });

  /** Observable current width in pixels. */
  get width(): number {
    return this.collapsed ? this.collapsedWidth : this.expandedWidth;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncWidthVars();
    this.syncChildren();
    if (typeof MutationObserver !== 'undefined') {
      this._observer = new MutationObserver(() => this.syncChildren());
      this._observer.observe(this, { childList: true, subtree: true });
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopDrag();
    this._observer?.disconnect();
    this._observer = undefined;
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('expandedWidth') || changed.has('collapsedWidth') || changed.has('minWidth') || changed.has('maxWidth')) {
      this.syncWidthVars();
    }
    if (changed.has('value') || changed.has('collapsed')) {
      this.syncChildren();
    }
    this._indicator.scheduleSync();
  }

  private clampWidth(w: number): number {
    return Math.round(Math.min(this.maxWidth, Math.max(this.minWidth, w)));
  }

  private syncWidthVars(): void {
    const clamped = this.clampWidth(this.expandedWidth);
    if (clamped !== this.expandedWidth) this.expandedWidth = clamped;
    this.style.setProperty('--_sidebar-w', `${this.expandedWidth}px`);
    this.style.setProperty('--_sidebar-collapsed-w', `${this.collapsedWidth}px`);
  }

  private getOwnItems(): LuiSidebarItem[] {
    return (Array.from(this.querySelectorAll('lui-sidebar-item')) as LuiSidebarItem[]).filter(
      (item) => item.closest('lui-sidebar') === this,
    );
  }

  private getOwnGroups(): LuiSidebarGroup[] {
    return (Array.from(this.querySelectorAll('lui-sidebar-group')) as LuiSidebarGroup[]).filter(
      (group) => group.closest('lui-sidebar') === this,
    );
  }

  private syncChildren = (): void => {
    for (const item of this.getOwnItems()) {
      item.selected = Boolean(this.value) && item.value === this.value;
      item.collapsed = this.collapsed;
      item.setAttribute('data-indicator-managed', '');
    }
    for (const group of this.getOwnGroups()) {
      group.collapsed = this.collapsed;
    }
    this._indicator.scheduleSync();
  };

  private handleItemSelect = (e: Event): void => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('lui-sidebar') !== this) return;
    e.stopPropagation();
    const val = (e as CustomEvent<{ value: string }>).detail?.value;
    if (!val || val === this.value) return;
    this.value = val;
    this.syncChildren();
    this.emit('lui-change', { value: val });
  };

  private handleToggleCollapse = (): void => {
    this.collapsed = !this.collapsed;
    this.syncChildren();
    this.emit('lui-collapse', { collapsed: this.collapsed });
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const enabled = this.getOwnItems().filter((el) => !el.disabled);
    if (enabled.length < 2) return;
    const idx = enabled.findIndex((el) => e.composedPath().includes(el));
    if (idx < 0) return;
    e.preventDefault();
    const next = enabled[(idx + (e.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length];
    next?.focus();
  };

  private handleResizeStart = (e: PointerEvent): void => {
    if (!this.resizable || this.collapsed) return;
    e.preventDefault();
    this._dragging = true;
    this._dragStartX = e.clientX;
    this._dragStartWidth = this.expandedWidth;
    this.setAttribute('data-resizing', '');
    (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
    window.addEventListener('pointermove', this.handleResizeMove);
    window.addEventListener('pointerup', this.handleResizeEnd);
    window.addEventListener('pointercancel', this.handleResizeEnd);
  };

  private handleResizeMove = (e: PointerEvent): void => {
    if (!this._dragging) return;
    const growsToLeft = this.isRtl !== (this.position === 'end');
    const delta = (e.clientX - this._dragStartX) * (growsToLeft ? -1 : 1);
    const next = this.clampWidth(this._dragStartWidth + delta);
    if (next !== this.expandedWidth) {
      this.expandedWidth = next;
      this.syncWidthVars();
      this._indicator.sync();
      this.emit('lui-resize', { width: next });
    }
  };

  private handleResizeEnd = (): void => {
    this.stopDrag();
  };

  private stopDrag(): void {
    if (!this._dragging) return;
    this._dragging = false;
    this.removeAttribute('data-resizing');
    window.removeEventListener('pointermove', this.handleResizeMove);
    window.removeEventListener('pointerup', this.handleResizeEnd);
    window.removeEventListener('pointercancel', this.handleResizeEnd);
  }

  private handleResizerKeyDown = (e: KeyboardEvent): void => {
    if (!this.resizable || this.collapsed) return;
    const growsToLeft = this.isRtl !== (this.position === 'end');
    const step = e.shiftKey ? 32 : 12;
    let next = this.expandedWidth;
    if (e.key === 'ArrowRight') next += growsToLeft ? -step : step;
    else if (e.key === 'ArrowLeft') next += growsToLeft ? step : -step;
    else if (e.key === 'Home') next = this.minWidth;
    else if (e.key === 'End') next = this.maxWidth;
    else return;
    e.preventDefault();
    next = this.clampWidth(next);
    if (next !== this.expandedWidth) {
      this.expandedWidth = next;
      this.syncWidthVars();
      this._indicator.scheduleSync();
      this.emit('lui-resize', { width: next });
    }
  };

  private checkSlot(e: Event): boolean {
    return (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  }

  override render() {
    const showHeader = this._hasHeader || this._hasCompactHeader || this.collapsible;
    return html`
      <aside part="base" aria-label=${this.label}>
        <div part="header" class="header" ?hidden=${!showHeader}>
          <div class="header-slot">
            <slot name="header" @slotchange=${(e: Event) => { this._hasHeader = this.checkSlot(e); }}></slot>
          </div>
          <div class="header-compact-slot" ?data-has-content=${this._hasCompactHeader}>
            <slot name="header-compact" @slotchange=${(e: Event) => { this._hasCompactHeader = this.checkSlot(e); }}></slot>
          </div>
          ${this.collapsible
            ? html`
                <lui-icon-button
                  icon="panel-left"
                  size="sm"
                  variant="ghost"
                  label=${this.collapsed ? this.expandLabel : this.collapseLabel}
                  @click=${this.handleToggleCollapse}
                ></lui-icon-button>
              `
            : nothing}
        </div>
        <nav
          part="content"
          class="content"
          aria-label=${this.label}
          @lui-sidebar-select=${this.handleItemSelect}
          @keydown=${this.handleKeyDown}
          @scroll=${() => this._indicator.scheduleSync()}
        >
          <span part="indicator" class="indicator" aria-hidden="true"></span>
          <slot @slotchange=${this.syncChildren}></slot>
        </nav>
        <div part="footer" class="footer" ?hidden=${!this._hasFooter}>
          <slot name="footer" @slotchange=${(e: Event) => { this._hasFooter = this.checkSlot(e); }}></slot>
        </div>
      </aside>
      ${this.resizable && !this.collapsed
        ? html`
            <div
              part="resizer"
              class="resizer"
              role="separator"
              aria-orientation="vertical"
              aria-label=${this.resizeLabel}
              aria-valuemin=${this.minWidth}
              aria-valuemax=${this.maxWidth}
              aria-valuenow=${this.expandedWidth}
              tabindex="0"
              @pointerdown=${this.handleResizeStart}
              @lostpointercapture=${this.handleResizeEnd}
              @keydown=${this.handleResizerKeyDown}
            ></div>
          `
        : nothing}
    `;
  }
}

registerElement('lui-sidebar', LuiSidebar);
declare global { interface HTMLElementTagNameMap { 'lui-sidebar': LuiSidebar; } }
