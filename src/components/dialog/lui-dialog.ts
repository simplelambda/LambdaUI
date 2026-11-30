import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin, uniqueId } from '../../core/index.js';
import '../icon/lui-icon.js';

export type DialogSize = 'sm' | 'md' | 'lg' | 'full';

export class LuiDialog extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: contents; }
      dialog {
        width: min(32rem, calc(100vw - 2rem));
        max-height: calc(100dvh - 3rem);
        padding: 0;
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
        background: var(--lui-surface-overlay);
        color: var(--lui-text-primary);
        box-shadow: var(--lui-shadow-lg);
        opacity: 0;
        transform: translateY(calc(6px * var(--lui-motion-scale, 1))) scale(calc(1 - 0.025 * var(--lui-motion-scale, 1)));
        transition-property: opacity, transform, display, overlay;
        transition-duration: var(--lui-duration-overlay);
        transition-timing-function: var(--lui-ease-exit);
        transition-behavior: allow-discrete;
      }
      :host([size='sm']) dialog { width: min(24rem, calc(100vw - 2rem)); }
      :host([size='lg']) dialog { width: min(46rem, calc(100vw - 2rem)); }
      :host([size='full']) dialog {
        width: calc(100vw - 2rem);
        height: calc(100dvh - 2rem);
        max-width: none;
        max-height: none;
      }
      dialog[open] {
        display: flex;
        flex-direction: column;
        opacity: 1;
        transform: translateY(0) scale(1);
        transition-timing-function: var(--lui-ease-enter);
      }
      @starting-style {
        dialog[open] {
          opacity: 0;
          transform: translateY(calc(6px * var(--lui-motion-scale, 1))) scale(calc(1 - 0.025 * var(--lui-motion-scale, 1)));
        }
      }
      dialog:modal {
        overscroll-behavior: contain;
      }
      dialog::backdrop {
        background: transparent;
        overflow: hidden;
        overscroll-behavior: contain;
        transition-property: background-color, display, overlay;
        transition-duration: var(--lui-duration-overlay);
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
      }
      h1 {
        margin: 0;
        font-size: var(--lui-text-lg);
        font-weight: var(--lui-font-weight-semibold);
        line-height: var(--lui-leading-tight);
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
      }
      .footer[hidden] { display: none; }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, reflect: true }) size: DialogSize = 'md';
  @property({ type: String, attribute: 'close-label' }) closeLabel = 'Close';
  @property({ type: Boolean, attribute: 'close-on-backdrop' }) closeOnBackdrop = true;

  @state() private _hasFooter = false;
  @query('dialog') private _dialog?: HTMLDialogElement;
  private _titleId = uniqueId('lui-dialog-title');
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

  show(): void {
    this.open = true;
  }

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
          ${this.heading ? html`<h1 id=${this._titleId}>${this.heading}</h1>` : html`<span></span>`}
          <button
            class="close-btn"
            type="button"
            aria-label=${this.closeLabel}
            @click=${() => this.hide('close-button')}
          >
            <lui-icon name="x" size="sm"></lui-icon>
          </button>
        </div>
        <div part="body" class="body"><slot></slot></div>
        <div part="footer" class="footer" ?hidden=${!this._hasFooter}>
          <slot
            name="footer"
            @slotchange=${(e: Event) => {
              this._hasFooter = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
            }}
          ></slot>
        </div>
      </dialog>
    `;
  }
}

registerElement('lui-dialog', LuiDialog);
declare global { interface HTMLElementTagNameMap { 'lui-dialog': LuiDialog; } }
