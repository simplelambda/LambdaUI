import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export type StepStatus = 'pending' | 'active' | 'completed' | 'error';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  status?: StepStatus;
}

export class LuiStepper extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      ol {
        display: flex;
        align-items: flex-start;
        gap: var(--lui-space-2);
        list-style: none;
        margin: 0;
        padding: 0;
      }
      :host([orientation='vertical']) ol {
        flex-direction: column;
        gap: var(--lui-space-3);
      }
      li {
        position: relative;
        flex: 1 1 0;
        min-width: 0;
        display: flex;
        align-items: flex-start;
        gap: var(--lui-space-2);
      }
      .step-btn {
        display: flex;
        align-items: flex-start;
        gap: var(--lui-space-2-5, 0.625rem);
        width: 100%;
        padding: var(--lui-space-1);
        border: 0;
        border-radius: var(--lui-radius-md);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: default;
        transition: background-color var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      .step-btn.clickable { cursor: pointer; }
      .step-btn.clickable:hover { background: var(--lui-surface-hover); }
      .step-btn:focus-visible { ${focusRingMixin} }
      .badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        flex-shrink: 0;
        border-radius: var(--lui-radius-full);
        border: 1.5px solid var(--lui-border-strong);
        background: var(--lui-surface);
        color: var(--lui-text-secondary);
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-semibold);
        font-variant-numeric: tabular-nums;
        transition:
          background-color var(--lui-duration-state) var(--lui-ease-standard),
          border-color var(--lui-duration-state) var(--lui-ease-standard),
          color var(--lui-duration-state) var(--lui-ease-standard);
      }
      li[data-status='active'] .badge {
        border-color: var(--lui-accent);
        background: var(--lui-accent);
        color: var(--lui-on-accent);
      }
      li[data-status='completed'] .badge {
        border-color: var(--lui-success);
        background: var(--lui-success);
        color: var(--lui-on-success);
      }
      li[data-status='error'] .badge {
        border-color: var(--lui-danger);
        background: var(--lui-danger);
        color: var(--lui-on-danger);
      }
      .meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
      .title {
        font-size: var(--lui-text-sm);
        font-weight: var(--lui-font-weight-medium);
        color: var(--lui-text-secondary);
      }
      li[data-status='active'] .title,
      li[data-status='completed'] .title { color: var(--lui-text-primary); }
      li[data-status='error'] .title { color: var(--lui-danger-text); }
      .desc {
        font-size: var(--lui-text-xs);
        color: var(--lui-text-muted);
      }
      .connector {
        flex: 1 1 auto;
        height: 2px;
        margin-top: 0.875rem;
        background: var(--lui-border);
        border-radius: var(--lui-radius-full);
        transition: background-color var(--lui-duration-state) var(--lui-ease-standard);
      }
      .connector[data-done] { background: var(--lui-success); }
      :host([orientation='vertical']) .connector { display: none; }
    `,
  ];

  @property({ type: Array }) steps: StepItem[] = [];
  @property({ type: Number, reflect: true }) current = 0;
  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  @property({ type: Boolean, reflect: true }) clickable = false;
  @property({ type: String, reflect: true }) label = 'Progress steps';

  private statusOf(step: StepItem, idx: number): StepStatus {
    if (step.status) return step.status;
    if (idx < this.current) return 'completed';
    if (idx === this.current) return 'active';
    return 'pending';
  }

  override render() {
    return html`
      <nav part="base" aria-label=${this.label}>
        <ol>
          ${this.steps.map((step, idx) => {
            const st = this.statusOf(step, idx);
            return html`
              <li data-status=${st} aria-current=${st === 'active' ? 'step' : nothing}>
                <button
                  part="step"
                  type="button"
                  class="step-btn ${this.clickable ? 'clickable' : ''}"
                  ?disabled=${!this.clickable}
                  @click=${() => {
                    if (!this.clickable) return;
                    this.emit('lui-step-select', { index: idx, id: step.id });
                  }}
                >
                  <span class="badge">
                    ${st === 'completed'
                      ? html`<lui-icon name="check" size="xs"></lui-icon>`
                      : st === 'error'
                        ? html`<lui-icon name="x" size="xs"></lui-icon>`
                        : idx + 1}
                  </span>
                  <span class="meta">
                    <span class="title">${step.label}</span>
                    ${step.description ? html`<span class="desc">${step.description}</span>` : nothing}
                  </span>
                </button>
                ${idx < this.steps.length - 1
                  ? html`<span class="connector" ?data-done=${st === 'completed'} aria-hidden="true"></span>`
                  : nothing}
              </li>
            `;
          })}
        </ol>
      </nav>
    `;
  }
}

registerElement('lui-stepper', LuiStepper);
declare global { interface HTMLElementTagNameMap { 'lui-stepper': LuiStepper; } }
