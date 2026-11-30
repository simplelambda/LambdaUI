import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
export type HeadingAlign = 'start' | 'center' | 'end';

export class LuiHeading extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        min-width: 0;
        color: var(--lui-text-primary);
        font-family: var(--lui-font-display);
        font-weight: var(--lui-font-weight-semibold);
        line-height: var(--lui-leading-tight);
        letter-spacing: var(--lui-tracking-tight);
        font-size: var(--lui-text-xl);
      }
      :host([size='sm']) {
        font-size: var(--lui-text-sm);
        letter-spacing: var(--lui-tracking-normal);
      }
      :host([size='md']) {
        font-size: var(--lui-text-base);
        letter-spacing: var(--lui-tracking-normal);
      }
      :host([size='lg']) {
        font-size: var(--lui-text-lg);
      }
      :host([size='xl']) {
        font-size: var(--lui-text-xl);
      }
      :host([size='2xl']) {
        font-size: var(--lui-text-2xl);
      }
      :host([size='3xl']) {
        font-size: var(--lui-text-3xl);
      }
      :host([size='4xl']) {
        font-size: var(--lui-text-4xl);
      }
      :host([align='center']) {
        text-align: center;
      }
      :host([align='end']) {
        text-align: end;
      }
      .heading {
        margin: 0;
        font: inherit;
        color: inherit;
        text-wrap: balance;
      }
      :host([truncate]) .heading {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  @property({ type: Number, reflect: true })
  level: HeadingLevel = 2;

  @property({ type: String, reflect: true })
  size: HeadingSize = 'xl';

  @property({ type: String, reflect: true })
  align: HeadingAlign = 'start';

  @property({ type: Boolean, reflect: true })
  truncate = false;

  override render() {
    switch (this.level) {
      case 1:
        return html`<h1 part="base" class="heading"><slot></slot></h1>`;
      case 3:
        return html`<h3 part="base" class="heading"><slot></slot></h3>`;
      case 4:
        return html`<h4 part="base" class="heading"><slot></slot></h4>`;
      case 5:
        return html`<h5 part="base" class="heading"><slot></slot></h5>`;
      case 6:
        return html`<h6 part="base" class="heading"><slot></slot></h6>`;
      default:
        return html`<h2 part="base" class="heading"><slot></slot></h2>`;
    }
  }
}

registerElement('lui-heading', LuiHeading);

declare global {
  interface HTMLElementTagNameMap {
    'lui-heading': LuiHeading;
  }
}
