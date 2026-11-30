import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin, uniqueId } from '../../core/index.js';
import '../icon/lui-icon.js';

export type DrawerPlacement = 'start' | 'end';
export type DrawerSize = 'sm' | 'md' | 'lg';

export class LuiDrawer extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: contents; }
      dialog {
        position: fixed;
        inset-block: 0;
        inset-inline-start: auto;
        inset-inline-end: 0;
        width: min(26rem, calc(100vw - 2rem));
        height: 100dvh;
        max-height: 100dvh;
        margin: 0;
        padding: 0;
        border: 0;
        border-inline-start: 1px solid var(--lui-border);
        background: var(--lui-surface-overlay);
        color: var(--lui-text-primary);
        box-shadow: var(--lui-shadow-lg);
        opacity: 0;
        transform: translateX(calc(100% * var(--lui-motion-scale, 1)));
        transition-property: opacity, transform, display, overlay;
        transition-duration: var(--lui-duration-layout);
        transition-timing-function: var(--lui-ease-exit);
        transition-behavior: allow-discrete;
      }
      :host([placement='start']) dialog {
        inset-inline-start: 0;
        inset-inline-end: auto;
        border-inline-start: 0;
        border-inline-end: 1px solid var(--lui-border);
        transform: translateX(calc(-100% * var(--lui-motion-scale, 1)));
      }
      :host([size='sm']) dialog { width: min(20rem, calc(100vw - 2rem)); }
      :host([size='lg']) dialog { width: min(36rem, calc(100vw - 2rem)); }
      dialog[open] {
        display: flex;
        flex-direction: column;
        opacity: 1;
        transform: translateX(0);
        transition-timing-function: var(--lui-ease-enter);
      }
      @starting-style {
        dialog[open] {
          opacity: 0;
          transform: translateX(calc(100% * var(--lui-motion-scale, 1)));
        }
      }
      :host([placement='start']) dialog[open] {
        transform: translateX(0);
      }
      dialog::backdrop {
        background: transparent;
        transition-property: background-color, display, overlay;
        transition-duration: var(--lui-duration-layout);
        transition-timing-function: var(--lui-ease-standard);
        transition-behavior: allow-discrete;
      }
      dialog[open]::backdrop {
        background: var(--lui-backdrop);
      }
      @starting-style {
        dialog[open]::backdrop {
          background: transparent;
        }
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-3);
        padding: var(--lui-space-4) var(--lui-space-5);
        border-bottom: 1px solid var(--lui-border-subtle);
        flex-shrink: 0;
      }
      h2 {
        margin: 0;
        font-size: var(--lui-text-md);
        font-weight: var(--lui-font-weight-semibold);
      }
      .close-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        padding: 0;
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-secondary);
        cursor: pointer;
      }
      .close-btn:hover { background: var(--lui-surface-hover); color: var(--lui-text-primary); }
      .close-btn:focus-visible { ${focusRingMixin} }
      .body {
        padding: var(--lui-space-5);
        overflow-y: auto;
        flex: 1 1 auto;
      }
      .footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: var(--lui-space-2);
        padding: var(--lui-space-3) var(--lui-space-5);
        border-top: 1px solid var(--lui-border-subtle);
        background: var(--lui-surface-subtle);
        flex-shrink: 0;
      }
      .footer[hidden] { display: none; }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, reflect: true }) placement: DrawerPlacement = 'end';
  @property({ type: String, reflect: true }) size: DrawerSize = 'md';
  @property({ type: String, attribute: 'close-label' }) closeLabel = 'Close drawer';
  @property({ type: Boolean, attribute: 'close-on-backdrop' }) closeOnBackdrop = true;

  @state() private _hasFooter = false;
  @query('dialog') private _dialog?: HTMLDialogElement;
  private _titleId = uniqueId('lui-drawer-title');
  private _pressedOutside = false;

  protected override updated(changed: PropertyValues): void {
    if (changed.has('open') && this._dialog) {
      if (this.open && !this._dialog.open) {
        this._dialog.showModal();
        this.emit('lui-open');
      } else if (!this.open && this._dialog.open) {
        this._dialog.close();
      }
    }
  }

  show(): void { this.open = true; }
  hide(reason = 'programmatic'): void {
    if (!this.open) return;
    this.open = false;
    this._dialog?.close(reason);
  }

  private isOutside(e: PointerEvent): boolean {
    if (!this._dialog) return false;
    const r = this._dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  private handleNativeClose = (): void => {
    const reason = this._dialog?.returnValue || 'dismiss';
    if (this._dialog) this._dialog.returnValue = '';
    if (this.open) this.open = false;
    this.emit('lui-close', { reason });
  };

  override render() {
    return html`
      <dialog
        part="dialog"
        aria-labelledby=${this.heading ? this._titleId : nothing}
        @close=${this.handleNativeClose}
        @pointerdown=${(e: PointerEvent) => { this._pressedOutside = this.closeOnBackdrop && this.isOutside(e); }}
        @pointerup=${(e: PointerEvent) => {
          if (this._pressedOutside && this.closeOnBackdrop && this.isOutside(e)) {
            this.hide('backdrop');
          }
          this._pressedOutside = false;
        }}
      >
        <div part="header" class="header">
          ${this.heading ? html`<h2 id=${this._titleId}>${this.heading}</h2>` : html`<span></span>`}
          <button class="close-btn" type="button" aria-label=${this.closeLabel} @click=${() => this.hide('close-button')}>
            <lui-icon name="x" size="sm"></lui-icon>
          </button>
        </div>
        <div part="body" class="body"><slot></slot></div>
        <div part="footer" class="footer" ?hidden=${!this._hasFooter}>
          <slot name="footer" @slotchange=${(e: Event) => {
            this._hasFooter = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
          }}></slot>
        </div>
      </dialog>
    `;
  }
}

registerElement('lui-drawer', LuiDrawer);
declare global { interface HTMLElementTagNameMap { 'lui-drawer': LuiDrawer; } }
