import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type SidebarMode = 'auto' | 'inline' | 'overlay';
export type AppShellPadding = 'default' | 'none';

export class LuiAppShell extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: flex;
        width: 100%;
        height: 100%;
        min-height: 0;
        container-type: inline-size;
        background: var(--lui-bg);
        color: var(--lui-text-primary);
      }
      .shell {
        position: relative;
        display: flex;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
      }
      .sidebar {
        display: flex;
        flex-shrink: 0;
        height: 100%;
        min-height: 0;
        align-items: stretch;
        z-index: 2;
      }
      .sidebar[hidden] { display: none; }
      .backdrop {
        display: none;
        position: absolute;
        inset: 0;
        background: var(--lui-backdrop);
        z-index: 1;
        opacity: 1;
        transition: opacity var(--lui-duration-layout) var(--lui-ease-standard);
      }
      @starting-style {
        .sidebar[hidden] { display: none; }
      .backdrop { opacity: 0; }
      }
      /* Explicit overlay mode or auto mode on narrow containers (< 48rem / 768px) */
      :host([sidebar-mode='overlay']) .sidebar {
        position: absolute;
        inset-block: 0;
        inset-inline-start: 0;
        transform: translateX(-105%);
        transition: transform var(--lui-duration-layout) var(--lui-ease-standard);
        box-shadow: var(--lui-shadow-lg);
      }
      :host([sidebar-mode='overlay']:dir(rtl)) .sidebar {
        transform: translateX(105%);
      }
      :host([sidebar-mode='overlay'][sidebar-open]) .sidebar {
        transform: translateX(0);
      }
      :host([sidebar-mode='overlay'][sidebar-open]) .backdrop {
        display: block;
      }
      @container (max-width: 48rem) {
        :host([sidebar-mode='auto']) .sidebar {
          position: absolute;
          inset-block: 0;
          inset-inline-start: 0;
          transform: translateX(-105%);
          transition: transform var(--lui-duration-layout) var(--lui-ease-standard);
          box-shadow: var(--lui-shadow-lg);
        }
        :host([sidebar-mode='auto']:dir(rtl)) .sidebar {
          transform: translateX(105%);
        }
        :host([sidebar-mode='auto'][sidebar-open]) .sidebar {
          transform: translateX(0);
        }
        :host([sidebar-mode='auto'][sidebar-open]) .backdrop {
          display: block;
        }
        :host(:not([aside-mode='inline'])) .aside {
          display: none;
        }
      }
      .body-col {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
      }
      .header {
        flex-shrink: 0;
        background: var(--lui-surface);
        border-bottom: 1px solid var(--lui-border);
      }
      .middle {
        display: flex;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
      }
      main {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        padding: var(--lui-space-6);
      }
      :host([padding='none']) main {
        padding: 0;
      }
      .aside {
        flex-shrink: 0;
        inline-size: var(--lui-app-shell-aside-width, 18rem);
        max-inline-size: 100%;
        background: var(--lui-surface);
        border-inline-start: 1px solid var(--lui-border);
        overflow-y: auto;
        padding: var(--lui-app-shell-aside-padding, var(--lui-space-4));
      }
      .footer {
        flex-shrink: 0;
        background: var(--lui-surface);
        border-top: 1px solid var(--lui-border);
        padding: var(--lui-space-2) var(--lui-space-4);
        font-size: var(--lui-text-xs);
        color: var(--lui-text-secondary);
      }
      [hidden] { display: none; }
    `,
  ];

  @property({ type: String, reflect: true, attribute: 'sidebar-mode' })
  sidebarMode: SidebarMode = 'auto';

  @property({ type: Boolean, reflect: true, attribute: 'sidebar-open' })
  sidebarOpen = false;

  @property({ type: String, reflect: true })
  padding: AppShellPadding = 'default';

  @property({ type: String, reflect: true, attribute: 'aside-mode' })
  asideMode: 'auto' | 'inline' = 'auto';

  @state() private _hasSidebar = false;
  @state() private _hasHeader = false;
  @state() private _hasAside = false;
  @state() private _hasFooter = false;
  @state() private _isNarrow = false;

  private _ro?: ResizeObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    this._hasSidebar = [...this.children].some((child) => child.slot === 'sidebar');
    document.addEventListener('keydown', this.handleKeyDown);
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width ?? this.clientWidth;
        this._isNarrow = w > 0 && w <= 768;
      });
      this._ro.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.handleKeyDown);
    this._ro?.disconnect();
    this._ro = undefined;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && !e.defaultPrevented && this._hasSidebar && this.isSidebarOverlay && this.sidebarOpen) {
      e.preventDefault();
      this.closeOverlay();
    }
  };

  private checkSlot(e: Event): boolean {
    return (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  }

  private closeOverlay = (): void => {
    if (!this.sidebarOpen) return;
    this.sidebarOpen = false;
    this.emit('lui-sidebar-close');
  };

  private get isSidebarOverlay(): boolean {
    return this.sidebarMode === 'overlay' || (this.sidebarMode === 'auto' && this._isNarrow);
  }

  override render() {
    const sidebarInert = this.isSidebarOverlay && !this.sidebarOpen;
    return html`
      <div part="base" class="shell">
        <div part="sidebar" class="sidebar" ?hidden=${!this._hasSidebar} ?inert=${sidebarInert}>
          <slot name="sidebar" @slotchange=${(e: Event) => { this._hasSidebar = this.checkSlot(e); }}></slot>
        </div>
        ${this._hasSidebar && this.sidebarOpen
          ? html`<div class="backdrop" aria-hidden="true" @click=${this.closeOverlay}></div>`
          : nothing}
        <div class="body-col">
          <div part="header" class="header" ?hidden=${!this._hasHeader}>
            <slot name="header" @slotchange=${(e: Event) => { this._hasHeader = this.checkSlot(e); }}></slot>
          </div>
          <div class="middle">
            <main part="main"><slot></slot></main>
            <aside part="aside" class="aside" ?hidden=${!this._hasAside}>
              <slot name="aside" @slotchange=${(e: Event) => { this._hasAside = this.checkSlot(e); }}></slot>
            </aside>
          </div>
          <footer part="footer" class="footer" ?hidden=${!this._hasFooter}>
            <slot name="footer" @slotchange=${(e: Event) => { this._hasFooter = this.checkSlot(e); }}></slot>
          </footer>
        </div>
      </div>
    `;
  }
}

registerElement('lui-app-shell', LuiAppShell);
declare global { interface HTMLElementTagNameMap { 'lui-app-shell': LuiAppShell; } }
