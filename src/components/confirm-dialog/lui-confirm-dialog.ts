import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement } from '../../core/index.js';
import '../dialog/lui-dialog.js';
import '../button/lui-button.js';
import '../text/lui-text.js';

export class LuiConfirmDialog extends LuiElement {
  static override styles = css`:host { display: contents; }`;

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String, reflect: true }) heading = 'Confirm action';
  @property({ type: String, reflect: true }) message = '';
  @property({ type: String, attribute: 'confirm-label' }) confirmLabel = 'Confirm';
  @property({ type: String, attribute: 'cancel-label' }) cancelLabel = 'Cancel';
  @property({ type: String, reflect: true }) tone: 'primary' | 'danger' | 'warning' = 'primary';

  private _confirmed = false;

  private onConfirm = (): void => {
    this._confirmed = true;
    this.open = false;
    this.emit('lui-confirm');
  };

  private onCancel = (): void => {
    this._confirmed = false;
    this.open = false;
  };

  private onDialogClose = (): void => {
    this.open = false;
    if (!this._confirmed) {
      this.emit('lui-cancel');
    }
    this._confirmed = false;
  };

  override render() {
    return html`
      <lui-dialog ?open=${this.open} heading=${this.heading} @lui-close=${this.onDialogClose}>
        ${this.message ? html`<lui-text size="sm" tone="secondary">${this.message}</lui-text>` : nothing}
        <slot></slot>
        <lui-button slot="footer" variant="outline" tone="neutral" @click=${this.onCancel}>
          ${this.cancelLabel}
        </lui-button>
        <lui-button slot="footer" tone=${this.tone} @click=${this.onConfirm}>
          ${this.confirmLabel}
        </lui-button>
      </lui-dialog>
    `;
  }
}

registerElement('lui-confirm-dialog', LuiConfirmDialog);
declare global { interface HTMLElementTagNameMap { 'lui-confirm-dialog': LuiConfirmDialog; } }
