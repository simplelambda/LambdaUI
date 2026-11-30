import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import type { Placement } from '@floating-ui/dom';
import { LuiElement, registerElement, baseReset, uniqueId } from '../../core/index.js';
import { OverlayController } from '../../primitives/overlay/index.js';

export class LuiTooltip extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; }
      .trigger { display: inline-flex; }
      .tip {
        z-index: var(--lui-z-tooltip);
        max-width: 18rem;
        padding: var(--lui-space-1) var(--lui-space-2);
        border-radius: var(--lui-radius-sm);
        background: var(--lui-text-primary);
        color: var(--lui-surface);
        font-size: var(--lui-text-xs);
        line-height: var(--lui-leading-snug);
        box-shadow: var(--lui-shadow-sm);
        pointer-events: none;
      }
    `,
  ];

  @property({ type: String, reflect: true }) text = '';
  @property({ type: String, reflect: true }) placement: Placement = 'top';
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private _open = false;
  @query('.trigger') private _trigger?: HTMLElement;
  @query('.tip') private _tip?: HTMLElement;

  private _id = uniqueId('lui-tip');
  private _overlay = new OverlayController(this);

  protected override updated(changed: PropertyValues): void {
    if (changed.has('_open')) {
      if (this._open && this._trigger && this._tip) {
        this._overlay.attach(this._trigger, this._tip, {
          placement: this.placement,
          offsetPx: 6,
          closeOnOutsideClick: false,
          onClose: () => { this._open = false; },
        });
      } else {
        this._overlay.detach(false);
      }
    }
  }

  private show = (): void => {
    if (!this.disabled && this.text) this._open = true;
  };
  private hide = (): void => {
    this._open = false;
  };

  override render() {
    return html`
      <span
        class="trigger"
        aria-describedby=${this._open ? this._id : nothing}
        @mouseenter=${this.show}
        @mouseleave=${this.hide}
        @focusin=${this.show}
        @focusout=${this.hide}
      >
        <slot></slot>
      </span>
      ${this._open && this.text
        ? html`<div part="tooltip" id=${this._id} class="tip" role="tooltip">${this.text}</div>`
        : nothing}
    `;
  }
}

registerElement('lui-tooltip', LuiTooltip);
declare global { interface HTMLElementTagNameMap { 'lui-tooltip': LuiTooltip; } }
