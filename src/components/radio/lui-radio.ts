import { LitElement, css, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';

export class LuiRadio extends LuiElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
      }
      .base {
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-2);
        cursor: pointer;
        user-select: none;
        font-size: var(--lui-text-sm);
        color: var(--lui-text-primary);
        outline: none;
        border-radius: var(--lui-radius-xs);
        touch-action: manipulation;
      }
      .base[aria-disabled='true'] {
        cursor: not-allowed;
        color: var(--lui-disabled-text);
      }
      .control {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.125rem;
        height: 1.125rem;
        flex-shrink: 0;
        border: 1.5px solid var(--lui-border-strong);
        border-radius: var(--lui-radius-full);
        background: var(--lui-surface);
        transition: border-color var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .base:hover:not([aria-disabled='true']) .control {
        border-color: var(--lui-accent);
      }
      .base[aria-checked='true'] .control {
        border-color: var(--lui-accent);
      }
      .dot {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: var(--lui-radius-full);
        background: var(--lui-accent);
        transform: scale(0);
        transition: transform var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .base[aria-checked='true'] .dot {
        transform: scale(1);
      }
      .base[aria-disabled='true'] .control {
        background: var(--lui-disabled-bg);
        border-color: var(--lui-disabled-border);
      }
      .base[aria-disabled='true'] .dot {
        background: var(--lui-disabled-text);
      }
      .base:focus-visible .control {
        ${focusRingMixin}
      }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Managed by `<lui-radio-group>` for roving tabindex. */
  @property({ type: Number, attribute: false }) tabIndexValue = 0;

  @query('.base')
  private _base?: HTMLElement;

  override focus(options?: FocusOptions): void {
    this._base?.focus(options);
  }

  override blur(): void {
    this._base?.blur();
  }

  private select(): void {
    if (this.disabled) return;
    this.emit('lui-radio-select', { value: this.value });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === ' ') {
      e.preventDefault();
      this.select();
    }
  };

  override render() {
    return html`
      <div
        part="base"
        class="base"
        role="radio"
        tabindex=${this.disabled ? -1 : this.tabIndexValue}
        aria-checked=${this.checked ? 'true' : 'false'}
        aria-disabled=${this.disabled ? 'true' : 'false'}
        @click=${() => this.select()}
        @keydown=${this.handleKeyDown}
      >
        <span part="control" class="control" aria-hidden="true">
          <span class="dot"></span>
        </span>
        <slot></slot>
      </div>
    `;
  }
}

registerElement('lui-radio', LuiRadio);

declare global {
  interface HTMLElementTagNameMap {
    'lui-radio': LuiRadio;
  }
}
