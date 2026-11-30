import { LitElement, css, html, nothing } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiSidebarItem extends LuiElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        min-width: 0;
        position: relative;
        z-index: 1;
      }
      button {
        display: flex;
        align-items: center;
        gap: var(--lui-space-2-5, 0.625rem);
        width: 100%;
        min-height: 2.25rem;
        padding: var(--lui-space-1-5) var(--lui-space-2-5, 0.625rem);
        border: 0;
        border-radius: var(--lui-radius-md);
        background: transparent;
        color: var(--lui-text-secondary);
        font: inherit;
        font-size: var(--lui-text-sm);
        font-weight: var(--lui-font-weight-regular);
        text-align: start;
        cursor: pointer;
        overflow: hidden;
        transition:
          background-color var(--lui-duration-feedback) var(--lui-ease-standard),
          color var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      button:hover:not(:disabled):not([aria-current='page']) {
        background: var(--lui-surface-hover);
        color: var(--lui-text-primary);
      }
      button[aria-current='page'] {
        background: var(--lui-accent-subtle);
        color: var(--lui-accent-text);
        font-weight: var(--lui-font-weight-medium);
      }
      /* When managed by Sidebar's sliding SelectionIndicatorController, let the gliding pill paint the background */
      :host([data-indicator-managed]) button[aria-current='page'] {
        background: transparent;
      }
      button:focus-visible { ${focusRingMixin} }
      button:disabled { color: var(--lui-disabled-text); cursor: not-allowed; }
      .icon-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.25rem;
        height: 1.25rem;
        flex-shrink: 0;
      }
      .label {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        opacity: 1;
        transition: opacity var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .end {
        flex-shrink: 0;
        opacity: 1;
        transition: opacity var(--lui-duration-fast) var(--lui-ease-standard);
      }
      :host([collapsed]) button {
        gap: 0;
        justify-content: center;
        padding-inline: 0;
      }
      :host([collapsed]) .label,
      :host([collapsed]) .end {
        opacity: 0;
        width: 0;
        flex: 0 0 0;
        overflow: hidden;
        pointer-events: none;
      }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) icon = '';
  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) collapsed = false;

  @query('button') private _btn?: HTMLButtonElement;

  override focus(options?: FocusOptions): void {
    this._btn?.focus(options);
  }

  private handleClick = (): void => {
    if (this.disabled) return;
    this.emit('lui-sidebar-select', { value: this.value });
  };

  override render() {
    const textLabel = (this.textContent ?? '').trim();
    // Persistent button DOM across collapsed/expanded toggles — never recreates DOM or loses focus
    return html`
      <button
        part="base"
        type="button"
        ?disabled=${this.disabled}
        aria-current=${this.selected ? 'page' : nothing}
        aria-label=${this.collapsed ? textLabel || this.value : nothing}
        title=${this.collapsed ? textLabel || this.value : nothing}
        @click=${this.handleClick}
      >
        ${this.icon
          ? html`<span class="icon-wrap"><lui-icon name=${this.icon} size="md"></lui-icon></span>`
          : nothing}
        <span class="label"><slot></slot></span>
        <span class="end"><slot name="end"></slot></span>
      </button>
    `;
  }
}

registerElement('lui-sidebar-item', LuiSidebarItem);
declare global { interface HTMLElementTagNameMap { 'lui-sidebar-item': LuiSidebarItem; } }
