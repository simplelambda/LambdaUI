import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import '../label/lui-label.js';
import '../text/lui-text.js';

export class LuiFormField extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; min-width: 0; }
      .base { display: flex; flex-direction: column; gap: var(--lui-space-1-5); }
    `,
  ];

  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) description = '';
  @property({ type: String, reflect: true }) error = '';
  @property({ type: String, reflect: true }) for = '';
  @property({ type: Boolean, reflect: true }) required = false;

  @query('slot') private _slot?: HTMLSlotElement;

  protected override updated(changed: PropertyValues): void {
    if (changed.has('label') || changed.has('error') || changed.has('required') || changed.has('for')) {
      this.syncSlottedControls();
    }
  }

  /**
   * Cross-Shadow-DOM accessibility bridge:
   * `<label for="...">` inside Shadow DOM cannot cross into slotted Light DOM
   * controls by ID alone. Propagating `label` (for `lui-*` controls) or
   * `aria-label` (for native controls) guarantees every control exposes an
   * accessible name in the browser's accessibility tree.
   */
  private syncSlottedControls = (): void => {
    const nodes = this._slot?.assignedElements({ flatten: true }) ?? [];
    for (const el of nodes) {
      if (this.label) {
        const tag = el.tagName.toLowerCase();
        if (tag.startsWith('lui-')) {
          const currentLabel = el.getAttribute('label');
          if (!currentLabel || el.hasAttribute('data-lui-field-labeled')) {
            el.setAttribute('label', this.label);
            el.setAttribute('data-lui-field-labeled', '');
          }
        } else if (!el.hasAttribute('aria-label') || el.hasAttribute('data-lui-field-labeled')) {
          el.setAttribute('aria-label', this.label);
          el.setAttribute('data-lui-field-labeled', '');
        }
      }
      if (el.tagName.toLowerCase().startsWith('lui-')) {
        if (this.error) {
          el.setAttribute('invalid', '');
          el.setAttribute('data-lui-field-invalid', '');
        } else if (el.hasAttribute('data-lui-field-invalid')) {
          el.removeAttribute('invalid');
          el.removeAttribute('data-lui-field-invalid');
        }
      }
    }
  };

  private handleLabelClick = (): void => {
    const nodes = this._slot?.assignedElements({ flatten: true }) ?? [];
    const target =
      (this.for ? (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.for) : null) ??
      nodes[0];
    if (target && typeof (target as HTMLElement).focus === 'function') {
      (target as HTMLElement).focus();
    }
  };

  override render() {
    return html`
      <div part="base" class="base">
        ${this.label
          ? html`<lui-label for=${this.for} ?required=${this.required} @click=${this.handleLabelClick}>${this.label}</lui-label>`
          : nothing}
        <slot @slotchange=${this.syncSlottedControls}></slot>
        ${this.description && !this.error
          ? html`<lui-text part="description" size="xs" tone="muted">${this.description}</lui-text>`
          : nothing}
        ${this.error
          ? html`<lui-text part="error" size="xs" tone="danger" role="alert" aria-live="polite">${this.error}</lui-text>`
          : nothing}
      </div>
    `;
  }
}

registerElement('lui-form-field', LuiFormField);
declare global { interface HTMLElementTagNameMap { 'lui-form-field': LuiFormField; } }
