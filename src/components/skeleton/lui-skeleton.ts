import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type SkeletonVariant = 'text' | 'rect' | 'circle';

export class LuiSkeleton extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
      }
      .box {
        width: 100%;
        height: 1rem;
        border-radius: var(--lui-radius-md);
        background: var(--lui-surface-active);
        animation: lui-pulse 1.6s ease-in-out infinite;
      }
      :host([variant='text']) .box {
        height: 0.875rem;
        border-radius: var(--lui-radius-xs);
      }
      :host([variant='circle']) .box {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: var(--lui-radius-full);
      }
      @keyframes lui-pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.48; }
      }
      @media (prefers-reduced-motion: reduce) {
        .box { animation: none; }
      }
    `,
  ];

  @property({ type: String, reflect: true }) variant: SkeletonVariant = 'rect';
  @property({ type: String, reflect: true }) width = '';
  @property({ type: String, reflect: true }) height = '';

  override render() {
    const style = [
      this.width ? `width:${this.width}` : '',
      this.height ? `height:${this.height}` : '',
    ]
      .filter(Boolean)
      .join(';');
    return html`<div part="base" class="box" style=${style} aria-hidden="true"></div>`;
  }
}

registerElement('lui-skeleton', LuiSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'lui-skeleton': LuiSkeleton;
  }
}
