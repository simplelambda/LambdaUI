import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import { getIcon, onIconsChange } from '../../foundations/icons/index.js';

export type IconSize = 'inherit' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export class LuiIcon extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        line-height: 1;
        color: inherit;
        width: var(--lui-icon-size, 1em);
        height: var(--lui-icon-size, 1em);
        vertical-align: middle;
      }
      :host([size='xs']) {
        --lui-icon-size: 0.75rem;
      }
      :host([size='sm']) {
        --lui-icon-size: 0.875rem;
      }
      :host([size='md']) {
        --lui-icon-size: 1rem;
      }
      :host([size='lg']) {
        --lui-icon-size: 1.25rem;
      }
      :host([size='xl']) {
        --lui-icon-size: 1.5rem;
      }
      svg,
      ::slotted(svg) {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ];

  @property({ type: String, reflect: true })
  name = '';

  @property({ type: String, reflect: true })
  size: IconSize = 'inherit';

  @property({ type: String, reflect: true })
  label = '';

  @property({ type: Number, reflect: true, attribute: 'stroke-width' })
  strokeWidth = 1.75;

  private unsubscribeIcons?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribeIcons = onIconsChange(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribeIcons?.();
    this.unsubscribeIcons = undefined;
  }

  override render() {
    const def = this.name ? getIcon(this.name) : undefined;
    if (!def) {
      return html`<slot></slot>`;
    }
    const isStroke = def.mode !== 'fill';
    const hasLabel = this.label.trim().length > 0;
    return html`
      <svg
        part="svg"
        xmlns="http://www.w3.org/2000/svg"
        viewBox=${def.viewBox ?? '0 0 24 24'}
        fill=${isStroke ? 'none' : 'currentColor'}
        stroke=${isStroke ? 'currentColor' : 'none'}
        stroke-width=${isStroke ? String(this.strokeWidth) : nothing}
        stroke-linecap=${isStroke ? 'round' : nothing}
        stroke-linejoin=${isStroke ? 'round' : nothing}
        role=${hasLabel ? 'img' : nothing}
        aria-label=${hasLabel ? this.label : nothing}
        aria-hidden=${hasLabel ? nothing : 'true'}
      >
        ${unsafeSVG(def.body)}
      </svg>
    `;
  }
}

registerElement('lui-icon', LuiIcon);

declare global {
  interface HTMLElementTagNameMap {
    'lui-icon': LuiIcon;
  }
}
