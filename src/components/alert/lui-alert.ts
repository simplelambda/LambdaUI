import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const TONE_ICONS: Record<AlertTone, string> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-circle',
};

export class LuiAlert extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        --_bg: var(--lui-info-subtle);
        --_fg: var(--lui-info-text);
        --_border: var(--lui-info-border);
      }
      :host([tone='success']) { --_bg: var(--lui-success-subtle); --_fg: var(--lui-success-text); --_border: var(--lui-success-border); }
      :host([tone='warning']) { --_bg: var(--lui-warning-subtle); --_fg: var(--lui-warning-text); --_border: var(--lui-warning-border); }
      :host([tone='danger']) { --_bg: var(--lui-danger-subtle); --_fg: var(--lui-danger-text); --_border: var(--lui-danger-border); }
      .base {
        display: flex;
        align-items: flex-start;
        gap: var(--lui-space-3);
        padding: var(--lui-space-3) var(--lui-space-4);
        border: 1px solid var(--_border);
        border-radius: var(--lui-radius-md);
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--lui-text-sm);
      }
      .icon { margin-top: 0.125rem; flex-shrink: 0; }
      .body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: var(--lui-space-1); }
      .heading { font-weight: var(--lui-font-weight-semibold); }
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
        color: inherit;
        cursor: pointer;
        flex-shrink: 0;
      }
      .dismiss:hover { background: color-mix(in oklab, currentColor 12%, transparent); }
      .dismiss:focus-visible { ${focusRingMixin} }
    `,
  ];

  @property({ type: String, reflect: true }) tone: AlertTone = 'info';
  @property({ type: String, reflect: true }) heading = '';
  @property({ type: Boolean, reflect: true }) dismissible = false;
  @property({ type: String, attribute: 'dismiss-label' }) dismissLabel = 'Dismiss';

  override render() {
    const role = this.tone === 'danger' || this.tone === 'warning' ? 'alert' : 'status';
    return html`
      <div part="base" class="base" role=${role}>
        <lui-icon class="icon" name=${TONE_ICONS[this.tone] ?? 'info'} size="md"></lui-icon>
        <div class="body">
          ${this.heading ? html`<div class="heading">${this.heading}</div>` : nothing}
          <div><slot></slot></div>
        </div>
        ${this.dismissible
          ? html`
              <button class="dismiss" type="button" aria-label=${this.dismissLabel} @click=${() => this.emit('lui-dismiss')}>
                <lui-icon name="x" size="xs"></lui-icon>
              </button>
            `
          : nothing}
      </div>
    `;
  }
}

registerElement('lui-alert', LuiAlert);
declare global { interface HTMLElementTagNameMap { 'lui-alert': LuiAlert; } }
