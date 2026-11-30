import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export class LuiTag extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        max-width: 100%;
        vertical-align: middle;
        --_bg: var(--lui-surface-subtle);
        --_fg: var(--lui-text-primary);
        --_border: var(--lui-border);
      }
      :host([tone='accent']) {
        --_bg: var(--lui-accent-subtle);
        --_fg: var(--lui-accent-text);
        --_border: var(--lui-accent-border);
      }
      :host([tone='success']) {
        --_bg: var(--lui-success-subtle);
        --_fg: var(--lui-success-text);
        --_border: var(--lui-success-border);
      }
      :host([tone='warning']) {
        --_bg: var(--lui-warning-subtle);
        --_fg: var(--lui-warning-text);
        --_border: var(--lui-warning-border);
      }
      :host([tone='danger']) {
        --_bg: var(--lui-danger-subtle);
        --_fg: var(--lui-danger-text);
        --_border: var(--lui-danger-border);
      }
      :host([tone='info']) {
        --_bg: var(--lui-info-subtle);
        --_fg: var(--lui-info-text);
        --_border: var(--lui-info-border);
      }
      .base {
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-1);
        min-width: 0;
        padding: var(--lui-space-0-5) var(--lui-space-2);
        border: 1px solid var(--_border);
        border-radius: var(--lui-radius-sm);
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--lui-text-xs);
        font-weight: var(--lui-font-weight-medium);
        line-height: 1.4;
      }
      :host([disabled]) .base {
        opacity: 0.6;
      }
      .label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1rem;
        height: 1rem;
        padding: 0;
        margin-inline-end: -0.1875rem;
        border: 0;
        border-radius: var(--lui-radius-xs);
        background: transparent;
        color: inherit;
        cursor: pointer;
        opacity: 0.75;
      }
      .remove:hover:not(:disabled) {
        opacity: 1;
        background: color-mix(in oklab, currentColor 14%, transparent);
      }
      .remove:focus-visible {
        ${focusRingMixin}
      }
      .remove:disabled {
        cursor: not-allowed;
      }
    `,
  ];

  @property({ type: String, reflect: true })
  tone: TagTone = 'neutral';

  @property({ type: Boolean, reflect: true })
  removable = false;

  @property({ type: String, attribute: 'remove-label' })
  removeLabel = 'Remove';

  @property({ type: Boolean, reflect: true })
  disabled = false;

  private handleRemove = (): void => {
    if (this.disabled) return;
    this.emit('lui-remove');
  };

  override render() {
    return html`
      <span part="base" class="base">
        <slot name="start"></slot>
        <span class="label"><slot></slot></span>
        ${this.removable
          ? html`
              <button
                part="remove-button"
                class="remove"
                type="button"
                ?disabled=${this.disabled}
                aria-label=${this.removeLabel || 'Remove'}
                @click=${this.handleRemove}
              >
                <lui-icon name="x" size="xs"></lui-icon>
              </button>
            `
          : nothing}
      </span>
    `;
  }
}

registerElement('lui-tag', LuiTag);

declare global {
  interface HTMLElementTagNameMap {
    'lui-tag': LuiTag;
  }
}
