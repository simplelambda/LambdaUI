import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiFormControl, registerElement, baseReset } from '../../core/index.js';
import type { LuiRadio } from '../radio/lui-radio.js';

export type RadioGroupOrientation = 'vertical' | 'horizontal';

export class LuiRadioGroup extends LuiFormControl {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
      }
      .group {
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-2);
      }
      :host([orientation='horizontal']) .group {
        flex-direction: row;
        flex-wrap: wrap;
        gap: var(--lui-space-4);
      }
    `,
  ];

  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) orientation: RadioGroupOrientation = 'vertical';
  @property({ type: String, attribute: 'required-message' }) requiredMessage = 'Please select an option.';

  private _defaultValue = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this._defaultValue = this.value;
    this.syncRadios();
    this.syncFormState();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('disabled') || changed.has('_formDisabled')) {
      this.syncRadios();
    }
    if (changed.has('value') || changed.has('required') || changed.has('disabled') || changed.has('requiredMessage')) {
      this.syncFormState();
    }
  }

  private getRadios(): LuiRadio[] {
    return Array.from(this.querySelectorAll('lui-radio')) as LuiRadio[];
  }

  private syncRadios = (): void => {
    const radios = this.getRadios();
    const disabled = this.isDisabled;
    const enabled = radios.filter((r) => !r.disabled && !disabled);
    const hasChecked = enabled.some((r) => r.value === this.value);

    radios.forEach((r) => {
      r.checked = r.value === this.value;
      if (disabled) r.disabled = true;
      const isFocusable =
        !r.disabled && (r.checked || (!hasChecked && r === enabled[0]));
      r.tabIndexValue = isFocusable ? 0 : -1;
    });
  };

  private syncFormState(): void {
    this.setFormValue(this.isDisabled || !this.value ? null : this.value);
    if (this.required && !this.value) {
      this.setValidity({ valueMissing: true }, this.requiredMessage, this);
    } else {
      this.setValidity({});
    }
  }

  override formResetCallback(): void {
    this.value = this._defaultValue;
    this.syncRadios();
    this.syncFormState();
  }

  private selectValue(next: string): void {
    if (this.isDisabled || this.value === next) return;
    this.value = next;
    this.syncRadios();
    this.syncFormState();
    this.emit('lui-change', { value: this.value });
  }

  private handleRadioSelect = (e: Event): void => {
    e.stopPropagation();
    const detail = (e as CustomEvent<{ value: string }>).detail;
    if (detail) this.selectValue(detail.value);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.isDisabled) return;
    const enabled = this.getRadios().filter((r) => !r.disabled);
    if (enabled.length === 0) return;

    const currentIdx = enabled.findIndex((r) => r.checked);
    let nextIdx = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      nextIdx = (currentIdx + 1 + enabled.length) % enabled.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIdx = (currentIdx - 1 + enabled.length) % enabled.length;
    }

    if (nextIdx >= 0) {
      const target = enabled[nextIdx]!;
      this.selectValue(target.value);
      target.focus();
    }
  };

  override render() {
    return html`
      <div
        part="base"
        class="group"
        role="radiogroup"
        aria-label=${this.label || nothing}
        aria-orientation=${this.orientation}
        @lui-radio-select=${this.handleRadioSelect}
        @keydown=${this.handleKeyDown}
      >
        <slot @slotchange=${this.syncRadios}></slot>
      </div>
    `;
  }
}

registerElement('lui-radio-group', LuiRadioGroup);

declare global {
  interface HTMLElementTagNameMap {
    'lui-radio-group': LuiRadioGroup;
  }
}
