import { LitElement, css, html, nothing } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiMenuItem extends LuiElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      button {
        display: flex;
        align-items: center;
        gap: var(--lui-space-2);
        width: 100%;
        padding: var(--lui-space-1-5) var(--lui-space-2);
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-primary);
        font: inherit;
        font-size: var(--lui-text-sm);
        text-align: start;
        cursor: pointer;
      }
      :host([tone='danger']) button { color: var(--lui-danger-text); }
      button:hover:not(:disabled),
      button:focus-visible:not(:disabled) { background: var(--lui-surface-hover); }
      :host([tone='danger']) button:hover:not(:disabled) { background: var(--lui-danger-subtle); }
      button:focus-visible { ${focusRingMixin} outline-offset: -2px; }
      button:disabled { color: var(--lui-disabled-text); cursor: not-allowed; }
      .label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .end { margin-inline-start: auto; color: var(--lui-text-muted); font-size: var(--lui-text-xs); }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) icon = '';
  @property({ type: String, reflect: true }) tone: 'neutral' | 'danger' = 'neutral';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @query('button') private _btn?: HTMLButtonElement;

  override focus(options?: FocusOptions): void {
    this._btn?.focus(options);
  }

  override render() {
    return html`
      <button
        part="base"
        type="button"
        role="menuitem"
        ?disabled=${this.disabled}
        @click=${() => {
          if (!this.disabled) this.emit('lui-menu-select', { value: this.value });
        }}
      >
        ${this.icon ? html`<lui-icon name=${this.icon} size="sm"></lui-icon>` : nothing}
        <span class="label"><slot></slot></span>
        <span class="end"><slot name="end"></slot></span>
      </button>
    `;
  }
}

registerElement('lui-menu-item', LuiMenuItem);
declare global { interface HTMLElementTagNameMap { 'lui-menu-item': LuiMenuItem; } }
