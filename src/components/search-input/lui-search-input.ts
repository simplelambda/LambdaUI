import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import type { InputSize } from '../input/index.js';
import '../input/lui-input.js';
import '../icon/lui-icon.js';

export class LuiSearchInput extends LuiElement {
  static override styles = [baseReset, css`:host { display: block; width: 100%; min-width: 0; }`];

  @property({ type: String }) value = '';
  @property({ type: String, reflect: true }) placeholder = 'Search…';
  @property({ type: String, reflect: true }) label = 'Search';
  @property({ type: String, attribute: 'clear-label' }) clearLabel = 'Clear';
  @property({ type: String, reflect: true }) size: InputSize = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;

  private onInput = (e: Event): void => {
    e.stopPropagation();
    const val = (e as CustomEvent<{ value: string }>).detail.value;
    this.value = val;
    this.emit('lui-input', { value: val });
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' && !this.disabled) {
      this.emit('lui-search', { value: this.value });
    }
  };

  override render() {
    return html`
      <lui-input
        exportparts="base: input-base, input: input"
        type="search"
        .value=${this.value}
        placeholder=${this.placeholder}
        label=${this.label}
        clear-label=${this.clearLabel}
        size=${this.size}
        clearable
        ?disabled=${this.disabled}
        @lui-input=${this.onInput}
        @keydown=${this.onKeyDown}
      >
        <lui-icon slot="start" name="search" size="sm"></lui-icon>
      </lui-input>
    `;
  }
}

registerElement('lui-search-input', LuiSearchInput);
declare global { interface HTMLElementTagNameMap { 'lui-search-input': LuiSearchInput; } }
