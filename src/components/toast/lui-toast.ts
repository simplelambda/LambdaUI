import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import type { AlertTone } from '../alert/index.js';
import '../icon/lui-icon.js';

const ICONS: Record<AlertTone, string> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-circle',
};

export class LuiToast extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; max-width: 24rem; }
      :host(:not([open])) { display: none; }
      .base {
        display: flex;
        align-items: flex-start;
        gap: var(--lui-space-3);
        padding: var(--lui-space-3) var(--lui-space-4);
        background: var(--lui-surface-overlay);
        color: var(--lui-text-primary);
        border: 1px solid var(--lui-border);
        border-inline-start: 3px solid var(--lui-info);
        border-radius: var(--lui-radius-md);
        box-shadow: var(--lui-shadow-md);
        font-size: var(--lui-text-sm);
        opacity: 1;
        transform: translateY(0);
        transition:
          opacity var(--lui-duration-overlay) var(--lui-ease-enter),
          transform var(--lui-duration-overlay) var(--lui-ease-enter);
      }
      @starting-style {
        .base {
          opacity: 0;
          transform: translateY(calc(8px * var(--lui-motion-scale, 1)));
        }
      }
      :host([tone='success']) .base { border-inline-start-color: var(--lui-success); }
      :host([tone='warning']) .base { border-inline-start-color: var(--lui-warning); }
      :host([tone='danger']) .base { border-inline-start-color: var(--lui-danger); }
      .icon { margin-top: 0.125rem; color: var(--lui-info); }
      :host([tone='success']) .icon { color: var(--lui-success); }
      :host([tone='warning']) .icon { color: var(--lui-warning); }
      :host([tone='danger']) .icon { color: var(--lui-danger); }
      .body { flex: 1 1 auto; min-width: 0; }
      .heading { font-weight: var(--lui-font-weight-semibold); margin-bottom: 2px; }
      .msg { color: var(--lui-text-secondary); }
      .dismiss {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.5rem;
        height: 1.5rem;
        padding: 0;
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-muted);
        cursor: pointer;
      }
      .dismiss:hover { background: var(--lui-surface-hover); color: var(--lui-text-primary); }
      .dismiss:focus-visible { ${focusRingMixin} }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) tone: AlertTone = 'info';
  @property({ type: String, reflect: true }) heading = '';
  @property({ type: String, attribute: 'dismiss-label' }) dismissLabel = 'Dismiss';

  override render() {
    return html`
      <div part="base" class="base" role=${this.tone === 'danger' ? 'alert' : 'status'} aria-live="polite">
        <lui-icon class="icon" name=${ICONS[this.tone] ?? 'info'} size="md"></lui-icon>
        <div class="body">
          ${this.heading ? html`<div class="heading">${this.heading}</div>` : nothing}
          <div class="msg"><slot></slot></div>
        </div>
        <button
          class="dismiss"
          type="button"
          aria-label=${this.dismissLabel}
          @click=${() => {
            this.open = false;
            this.emit('lui-dismiss');
          }}
        >
          <lui-icon name="x" size="xs"></lui-icon>
        </button>
      </div>
    `;
  }
}

registerElement('lui-toast', LuiToast);
declare global { interface HTMLElementTagNameMap { 'lui-toast': LuiToast; } }
