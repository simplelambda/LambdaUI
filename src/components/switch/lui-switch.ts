import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { LuiFormControl, registerElement, baseReset, focusRingMixin } from '../../core/index.js';

export type SwitchSize = 'sm' | 'md' | 'lg';

export class LuiSwitch extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
        --_track-w: 2.25rem;
        --_track-h: 1.25rem;
        --_thumb: 0.875rem;
        --_font-size: var(--lui-text-sm);
      }
      :host([size='sm']) {
        --_track-w: 1.875rem;
        --_track-h: 1.0625rem;
        --_thumb: 0.75rem;
        --_font-size: var(--lui-text-xs);
      }
      :host([size='lg']) {
        --_track-w: 2.625rem;
        --_track-h: 1.5rem;
        --_thumb: 1.125rem;
        --_font-size: var(--lui-text-md);
      }
      label {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-2);
        cursor: pointer;
        user-select: none;
        color: var(--lui-text-primary);
        font-size: var(--_font-size);
        touch-action: manipulation;
      }
      label.disabled {
        cursor: not-allowed;
        color: var(--lui-disabled-text);
      }
      input {
        position: absolute;
        opacity: 0;
        width: var(--_track-w);
        height: var(--_track-h);
        margin: 0;
        cursor: inherit;
      }
      .track {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        width: var(--_track-w);
        height: var(--_track-h);
        padding: 2px;
        border-radius: var(--lui-radius-full);
        background: var(--lui-border-strong);
        transition: background-color var(--lui-duration-state) var(--lui-ease-standard);
      }
      .track.checked {
        background: var(--lui-accent);
      }
      label.disabled .track {
        background: var(--lui-disabled-border);
      }
      .thumb {
        width: var(--_thumb);
        height: var(--_thumb);
        border-radius: var(--lui-radius-full);
        transition: transform var(--lui-duration-state) var(--lui-ease-indicator);
        background: var(--lui-surface);
        box-shadow: var(--lui-shadow-xs);
        transition: transform var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .track.checked .thumb {
        transform: translateX(calc(var(--_track-w) - var(--_thumb) - 4px));
      }
      :host(:dir(rtl)) .track.checked .thumb {
        transform: translateX(calc(-1 * (var(--_track-w) - var(--_thumb) - 4px)));
      }
      input:focus-visible + .track {
        ${focusRingMixin}
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, attribute: 'default-checked' }) defaultChecked = false;
  @property({ type: String, reflect: true }) value = 'on';
  @property({ type: String, reflect: true }) size: SwitchSize = 'md';
  @property({ type: String, reflect: true }) label = '';

  @query('input')
  private _input?: HTMLInputElement;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.checked && this.defaultChecked) this.checked = true;
    this.syncFormState();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('checked') || changed.has('disabled') || changed.has('value')) {
      this.syncFormState();
    }
  }

  private syncFormState(): void {
    this.setFormValue(this.isDisabled || !this.checked ? null : this.value);
  }

  override formResetCallback(): void {
    this.checked = this.defaultChecked;
    this.syncFormState();
  }

  override focus(options?: FocusOptions): void {
    this._input?.focus(options);
  }

  override blur(): void {
    this._input?.blur();
  }

  private handleChange = (e: Event): void => {
    if (this.isDisabled) return;
    this.checked = (e.target as HTMLInputElement).checked;
    this.syncFormState();
    this.emit('lui-change', { checked: this.checked, value: this.value });
  };

  override render() {
    const disabled = this.isDisabled;
    return html`
      <label part="base" class=${disabled ? 'disabled' : ''}>
        <input
          type="checkbox"
          role="switch"
          name=${this.name || nothing}
          .value=${this.value}
          .checked=${live(this.checked)}
          ?disabled=${disabled}
          aria-checked=${this.checked ? 'true' : 'false'}
          aria-label=${this.label || nothing}
          @change=${this.handleChange}
        />
        <span part="track" class="track ${this.checked ? 'checked' : ''}" aria-hidden="true">
          <span part="thumb" class="thumb"></span>
        </span>
        <slot></slot>
      </label>
    `;
  }
}

registerElement('lui-switch', LuiSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'lui-switch': LuiSwitch;
  }
}
