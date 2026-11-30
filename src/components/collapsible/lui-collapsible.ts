import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin, uniqueId } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiCollapsible extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      .box {
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        background: var(--lui-surface);
        overflow: hidden;
      }
      .trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-2);
        width: 100%;
        padding: var(--lui-space-3) var(--lui-space-4);
        border: 0;
        background: transparent;
        font: inherit;
        font-size: var(--lui-text-sm);
        font-weight: var(--lui-font-weight-medium);
        color: var(--lui-text-primary);
        text-align: start;
        cursor: pointer;
        user-select: none;
        transition: background-color var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      .trigger:hover { background: var(--lui-surface-hover); }
      .trigger:focus-visible { ${focusRingMixin} outline-offset: -2px; }
      .chevron {
        flex-shrink: 0;
        color: var(--lui-text-muted);
        transition: transform var(--lui-duration-overlay) var(--lui-ease-standard);
      }
      :host([open]) .chevron { transform: rotate(180deg); }
      /* Fluid dynamic auto-height animation without fragile max-height hacks */
      .panel-grid {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        transition:
          grid-template-rows var(--lui-duration-overlay) var(--lui-ease-standard),
          opacity var(--lui-duration-state) var(--lui-ease-standard);
      }
      :host([open]) .panel-grid {
        grid-template-rows: 1fr;
        opacity: 1;
      }
      .panel-inner {
        overflow: hidden;
        min-height: 0;
      }
      .content {
        padding: var(--lui-space-3) var(--lui-space-4);
        border-top: 1px solid var(--lui-border-subtle);
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) heading = '';

  private _panelId = uniqueId('lui-collapsible-panel');

  toggle(): void {
    this.open = !this.open;
    this.emit('lui-toggle', { open: this.open });
  }

  override render() {
    return html`
      <div part="details" class="box">
        <button
          part="summary"
          class="trigger"
          type="button"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls=${this._panelId}
          @click=${this.toggle}
        >
          <span><slot name="summary">${this.heading}</slot></span>
          <lui-icon class="chevron" name="chevron-down" size="sm"></lui-icon>
        </button>
        <div id=${this._panelId} class="panel-grid" ?inert=${!this.open}>
          <div class="panel-inner">
            <div part="content" class="content"><slot></slot></div>
          </div>
        </div>
      </div>
    `;
  }
}

registerElement('lui-collapsible', LuiCollapsible);
declare global { interface HTMLElementTagNameMap { 'lui-collapsible': LuiCollapsible; } }
