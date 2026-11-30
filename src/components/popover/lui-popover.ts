import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { Placement } from '@floating-ui/dom';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import { OverlayController } from '../../primitives/overlay/index.js';

export class LuiPopover extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; }
      .trigger { display: inline-flex; }
      .panel {
        z-index: var(--lui-z-popover);
        min-width: 12rem;
        max-width: 24rem;
        padding: var(--lui-space-3);
        background: var(--lui-surface-overlay);
        color: var(--lui-text-primary);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        box-shadow: var(--lui-shadow-md);
        overflow: auto;
        opacity: 1;
        transform: translateY(0) scale(1);
        transition:
          opacity var(--lui-duration-overlay) var(--lui-ease-enter),
          transform var(--lui-duration-overlay) var(--lui-ease-enter);
      }
      @starting-style {
        .panel {
          opacity: 0;
          transform: translateY(calc(-4px * var(--lui-motion-scale, 1))) scale(calc(1 - 0.02 * var(--lui-motion-scale, 1)));
        }
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) placement: Placement = 'bottom-start';
  @query('.trigger') private _trigger?: HTMLElement;
  @query('.panel') private _panel?: HTMLElement;
  private _overlay = new OverlayController(this);

  protected override updated(changed: PropertyValues): void {
    if (changed.has('open')) {
      if (this.open && this._trigger && this._panel) {
        this._overlay.attach(this._trigger, this._panel, {
          placement: this.placement,
          onClose: () => this.hide(true),
        });
      } else if (!this.open) {
        this._overlay.detach(false);
      }
    }
  }

  show(): void {
    if (this.open) return;
    this.open = true;
    this.emit('lui-open');
  }

  hide(restoreFocus = false): void {
    if (!this.open) return;
    this.open = false;
    this._overlay.detach(restoreFocus);
    this.emit('lui-close');
  }

  override render() {
    return html`
      <span class="trigger" @click=${() => (this.open ? this.hide() : this.show())}>
        <slot name="trigger"></slot>
      </span>
      ${this.open ? html`<div part="panel" class="panel"><slot></slot></div>` : nothing}
    `;
  }
}

registerElement('lui-popover', LuiPopover);
declare global { interface HTMLElementTagNameMap { 'lui-popover': LuiPopover; } }
