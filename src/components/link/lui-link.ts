import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';

export type LinkTone = 'accent' | 'neutral' | 'danger';
export type LinkUnderline = 'always' | 'hover' | 'none';

export class LuiLink extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        --_fg: var(--lui-accent-text);
      }
      :host([tone='neutral']) {
        --_fg: var(--lui-text-primary);
      }
      :host([tone='danger']) {
        --_fg: var(--lui-danger-text);
      }
      a {
        display: inline-flex;
        align-items: center;
        gap: var(--lui-space-1);
        color: var(--_fg);
        font: inherit;
        text-decoration: none;
        text-underline-offset: 0.2em;
        border-radius: var(--lui-radius-xs);
        transition: color var(--lui-duration-fast) var(--lui-ease-standard);
      }
      :host([underline='always']) a,
      :host([underline='hover']) a:hover:not([aria-disabled='true']) {
        text-decoration: underline;
      }
      a:focus-visible {
        ${focusRingMixin}
      }
      a[aria-disabled='true'] {
        color: var(--lui-disabled-text);
        cursor: not-allowed;
        text-decoration: none;
      }
    `,
  ];

  @property({ type: String, reflect: true })
  href = '';

  @property({ type: String, reflect: true })
  target = '';

  @property({ type: String, reflect: true })
  rel = '';

  @property({ type: String, reflect: true })
  tone: LinkTone = 'accent';

  @property({ type: String, reflect: true })
  underline: LinkUnderline = 'hover';

  @property({ type: Boolean, reflect: true })
  disabled = false;

  override render() {
    const computedRel =
      this.rel || (this.target === '_blank' ? 'noopener noreferrer' : undefined);
    return html`
      <a
        part="base"
        href=${this.disabled ? nothing : this.href || nothing}
        target=${this.disabled ? nothing : this.target || nothing}
        rel=${this.disabled ? nothing : computedRel ?? nothing}
        aria-disabled=${this.disabled ? 'true' : nothing}
      >
        <slot></slot>
        <slot name="end"></slot>
      </a>
    `;
  }
}

registerElement('lui-link', LuiLink);

declare global {
  interface HTMLElementTagNameMap {
    'lui-link': LuiLink;
  }
}
