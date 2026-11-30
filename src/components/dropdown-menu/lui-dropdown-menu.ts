import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { Placement } from '@floating-ui/dom';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import { OverlayController } from '../../primitives/overlay/index.js';
import type { LuiMenuItem } from '../menu-item/lui-menu-item.js';

export class LuiDropdownMenu extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; }
      .trigger { display: inline-flex; }
      .menu {
        z-index: var(--lui-z-dropdown);
        min-width: 11rem;
        padding: var(--lui-space-1);
        background: var(--lui-surface-overlay);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        box-shadow: var(--lui-shadow-md);
        display: flex;
        flex-direction: column;
        gap: 2px;
        opacity: 1;
        transform: translateY(0) scale(1);
        transition:
          opacity var(--lui-duration-overlay) var(--lui-ease-enter),
          transform var(--lui-duration-overlay) var(--lui-ease-enter);
      }
      @starting-style {
        .menu {
          opacity: 0;
          transform: translateY(calc(-4px * var(--lui-motion-scale, 1))) scale(calc(1 - 0.02 * var(--lui-motion-scale, 1)));
        }
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) placement: Placement = 'bottom-start';
  @property({ type: String, reflect: true }) label = 'Menu';
  @query('.trigger') private _trigger?: HTMLElement;
  @query('.menu') private _menu?: HTMLElement;
  private _overlay = new OverlayController(this);

  protected override updated(changed: PropertyValues): void {
    if (changed.has('open')) {
      if (this.open && this._trigger && this._menu) {
        this._overlay.attach(this._trigger, this._menu, {
          placement: this.placement,
          onClose: () => {
            this.open = false;
            this._overlay.detach(true);
          },
        });
      } else if (!this.open) {
        this._overlay.detach(false);
      }
    }
  }

  private getItems(): LuiMenuItem[] {
    return Array.from(this.querySelectorAll<LuiMenuItem>('lui-menu-item:not([disabled])'));
  }

  private handleMenuSelect = (e: Event): void => {
    e.stopPropagation();
    const val = (e as CustomEvent<{ value: string }>).detail?.value;
    this.open = false;
    this._overlay.detach(true);
    if (val !== undefined) this.emit('lui-select', { value: val });
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.open) return;
    const items = this.getItems();
    if (items.length === 0) return;
    const idx = items.findIndex((i) => i === document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  override render() {
    return html`
      <span class="trigger" @click=${() => { this.open = !this.open; }}>
        <slot name="trigger"></slot>
      </span>
      ${this.open
        ? html`
            <div
              part="menu"
              class="menu"
              role="menu"
              aria-label=${this.label}
              @lui-menu-select=${this.handleMenuSelect}
              @keydown=${this.handleKeyDown}
            >
              <slot></slot>
            </div>
          `
        : nothing}
    `;
  }
}

registerElement('lui-dropdown-menu', LuiDropdownMenu);
declare global { interface HTMLElementTagNameMap { 'lui-dropdown-menu': LuiDropdownMenu; } }
