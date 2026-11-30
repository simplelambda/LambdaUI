import { css, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiFormControl, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiRating extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; vertical-align: middle; }
      .group {
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-1);
      }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        padding: 0;
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-border-strong);
        cursor: pointer;
        transition:
          color var(--lui-duration-feedback) var(--lui-ease-standard),
          transform var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      button:hover:not(:disabled) {
        transform: scale(calc(1 + 0.12 * var(--lui-motion-scale, 1)));
      }
      button[data-filled] {
        color: var(--lui-warning);
      }
      button:focus-visible { ${focusRingMixin} }
      button:disabled { cursor: not-allowed; opacity: 0.55; }
    `,
  ];

  @property({ type: Number, reflect: true }) value = 0;
  @property({ type: Number, reflect: true }) max = 5;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: String, reflect: true }) label = 'Rating';

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value')) {
      this.setFormValue(this.value > 0 ? String(this.value) : null);
    }
  }

  private select(val: number): void {
    if (this.isDisabled || this.readonly) return;
    const clamped = Math.max(0, Math.min(this.max, val));
    if (clamped === this.value) return;
    this.value = clamped;
    this.emit('lui-change', { value: clamped });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.isDisabled || this.readonly) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.select(Math.min(this.max, this.value + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this.select(Math.max(0, this.value - 1));
    }
  };

  override render() {
    const stars = Array.from({ length: Math.max(1, this.max) }, (_, i) => i + 1);
    return html`
      <div
        part="base"
        class="group"
        role="radiogroup"
        aria-label=${this.label}
        @keydown=${this.handleKeyDown}
      >
        ${stars.map((n) => {
          const checked = this.value === n;
          const filled = n <= this.value;
          return html`
            <button
              part="star"
              type="button"
              role="radio"
              aria-checked=${checked ? 'true' : 'false'}
              aria-label="${n} / ${this.max}"
              ?data-filled=${filled}
              ?disabled=${this.isDisabled}
              tabindex=${checked || (this.value === 0 && n === 1) ? 0 : -1}
              @click=${() => this.select(n)}
            >
              <lui-icon name="star" size="md"></lui-icon>
            </button>
          `;
        })}
      </div>
    `;
  }
}

registerElement('lui-rating', LuiRating);
declare global { interface HTMLElementTagNameMap { 'lui-rating': LuiRating; } }
