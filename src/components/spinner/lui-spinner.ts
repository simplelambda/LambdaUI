import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg';

export class LuiSpinner extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: var(--lui-spinner-indicator, currentColor);
        --_size: var(--lui-spinner-size, 1rem);
      }
      :host([size='xs']) {
        --_size: var(--lui-spinner-size, 0.75rem);
      }
      :host([size='sm']) {
        --_size: var(--lui-spinner-size, 0.875rem);
      }
      :host([size='md']) {
        --_size: var(--lui-spinner-size, 1.125rem);
      }
      :host([size='lg']) {
        --_size: var(--lui-spinner-size, 1.5rem);
      }
      svg {
        width: var(--_size);
        height: var(--_size);
        animation: lui-spin 750ms linear infinite;
      }
      .track {
        stroke: var(--lui-spinner-track, currentColor);
        opacity: 0.22;
      }
      .arc {
        stroke: currentColor;
        stroke-linecap: round;
        stroke-dasharray: 42 100;
      }
      @keyframes lui-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        svg {
          animation-duration: 2400ms;
        }
      }
    `,
  ];

  @property({ type: String, reflect: true })
  size: SpinnerSize = 'md';

  @property({ type: String, reflect: true })
  label = 'Loading…';

  override render() {
    const ariaLabel = this.label || 'Loading…';
    return html`
      <svg
        part="base"
        viewBox="0 0 24 24"
        fill="none"
        role="status"
        aria-label=${ariaLabel}
      >
        <circle class="track" cx="12" cy="12" r="9.5" stroke-width="2.5"></circle>
        <circle class="arc" cx="12" cy="12" r="9.5" stroke-width="2.5"></circle>
      </svg>
    `;
  }
}

registerElement('lui-spinner', LuiSpinner);

declare global {
  interface HTMLElementTagNameMap {
    'lui-spinner': LuiSpinner;
  }
}
