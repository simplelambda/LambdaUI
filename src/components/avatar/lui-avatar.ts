import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import '../icon/lui-icon.js';

export class LuiAvatar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: inline-flex; vertical-align: middle; --_s: 2.25rem; --_fs: var(--lui-text-xs); }
      :host([size='sm']) { --_s: 1.75rem; --_fs: 0.6875rem; }
      :host([size='lg']) { --_s: 3rem; --_fs: var(--lui-text-base); }
      .base {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--_s);
        height: var(--_s);
        border-radius: var(--lui-radius-full);
        background: var(--lui-accent-subtle);
        color: var(--lui-accent-text);
        border: 1px solid var(--lui-accent-border);
        font-size: var(--_fs);
        font-weight: var(--lui-font-weight-semibold);
        overflow: hidden;
        user-select: none;
      }
      img { width: 100%; height: 100%; object-fit: cover; display: block; }
    `,
  ];

  @property({ type: String, reflect: true }) src = '';
  @property({ type: String, reflect: true }) alt = '';
  @property({ type: String, reflect: true }) initials = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @state() private _imgError = false;

  override render() {
    const showImg = Boolean(this.src) && !this._imgError;
    return html`
      <span part="base" class="base" role="img" aria-label=${this.alt || this.initials || 'Avatar'}>
        ${showImg
          ? html`<img src=${this.src} alt=${this.alt} @error=${() => { this._imgError = true; }} />`
          : this.initials
            ? this.initials.slice(0, 2).toUpperCase()
            : html`<lui-icon name="user" size="sm"></lui-icon>`}
      </span>
    `;
  }
}

registerElement('lui-avatar', LuiAvatar);
declare global { interface HTMLElementTagNameMap { 'lui-avatar': LuiAvatar; } }
