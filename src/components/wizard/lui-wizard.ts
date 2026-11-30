import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import type { StepItem } from '../stepper/lui-stepper.js';
import '../stepper/lui-stepper.js';
import '../button/lui-button.js';

export class LuiWizard extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      .shell {
        display: flex;
        flex-direction: column;
        background: var(--lui-surface);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
        overflow: hidden;
      }
      .header {
        padding: var(--lui-space-4) var(--lui-space-5);
        border-bottom: 1px solid var(--lui-border-subtle);
        background: var(--lui-surface-subtle);
      }
      .body {
        padding: var(--lui-space-5);
        flex: 1 1 auto;
      }
      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-3);
        padding: var(--lui-space-3) var(--lui-space-5);
        border-top: 1px solid var(--lui-border-subtle);
        background: var(--lui-surface-subtle);
      }
      .actions { display: inline-flex; align-items: center; gap: var(--lui-space-2); }
    `,
  ];

  @property({ type: Array }) steps: StepItem[] = [];
  @property({ type: Number, reflect: true }) current = 0;
  @property({ type: Boolean, reflect: true, attribute: 'next-disabled' }) nextDisabled = false;
  @property({ type: Boolean, reflect: true }) busy = false;
  @property({ type: String, attribute: 'previous-label' }) previousLabel = 'Back';
  @property({ type: String, attribute: 'next-label' }) nextLabel = 'Continue';
  @property({ type: String, attribute: 'finish-label' }) finishLabel = 'Finish';
  @property({ type: String, attribute: 'cancel-label' }) cancelLabel = 'Cancel';
  @property({ type: Boolean, attribute: 'show-cancel' }) showCancel = true;

  private goTo(next: number): void {
    const clamped = Math.max(0, Math.min(this.steps.length - 1, next));
    if (clamped === this.current) return;
    const prev = this.current;
    this.current = clamped;
    this.emit('lui-step-change', { previous: prev, current: clamped, step: this.steps[clamped] });
  }

  override render() {
    const isFirst = this.current <= 0;
    const isLast = this.steps.length > 0 && this.current >= this.steps.length - 1;
    return html`
      <div part="base" class="shell">
        <div part="header" class="header">
          <lui-stepper
            .steps=${this.steps}
            .current=${this.current}
            clickable
            @lui-step-select=${(e: CustomEvent<{ index: number }>) => {
              if (e.detail.index < this.current) this.goTo(e.detail.index);
            }}
          ></lui-stepper>
        </div>
        <div part="body" class="body"><slot></slot></div>
        <div part="footer" class="footer">
          <div>
            ${this.showCancel
              ? html`<lui-button variant="ghost" tone="neutral" size="sm" ?disabled=${this.busy} @click=${() => this.emit('lui-cancel')}>${this.cancelLabel}</lui-button>`
              : nothing}
          </div>
          <div class="actions">
            ${!isFirst
              ? html`<lui-button variant="outline" tone="neutral" size="sm" ?disabled=${this.busy} @click=${() => this.goTo(this.current - 1)}>${this.previousLabel}</lui-button>`
              : nothing}
            ${isLast
              ? html`<lui-button variant="solid" tone="primary" size="sm" ?disabled=${this.nextDisabled} ?loading=${this.busy} @click=${() => this.emit('lui-finish')}>${this.finishLabel}</lui-button>`
              : html`<lui-button variant="solid" tone="primary" size="sm" ?disabled=${this.nextDisabled || this.busy} @click=${() => this.goTo(this.current + 1)}>${this.nextLabel}</lui-button>`}
          </div>
        </div>
      </div>
    `;
  }
}

registerElement('lui-wizard', LuiWizard);
declare global { interface HTMLElementTagNameMap { 'lui-wizard': LuiWizard; } }
