import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type TextTag = 'p' | 'span' | 'div' | 'small' | 'strong' | 'em';
export type TextSize = 'xs' | 'sm' | 'md' | 'base' | 'lg' | 'xl';
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type TextAlign = 'start' | 'center' | 'end';

export class LuiText extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        min-width: 0;
        color: var(--lui-text-primary);
        font-size: var(--lui-text-md);
        line-height: var(--lui-leading-normal);
        font-weight: var(--lui-font-weight-regular);
      }
      :host([as='span']),
      :host([as='small']),
      :host([as='strong']),
      :host([as='em']) {
        display: inline;
      }
      :host([size='xs']) {
        font-size: var(--lui-text-xs);
        line-height: var(--lui-leading-snug);
      }
      :host([size='sm']) {
        font-size: var(--lui-text-sm);
        line-height: var(--lui-leading-snug);
      }
      :host([size='md']) {
        font-size: var(--lui-text-md);
      }
      :host([size='base']) {
        font-size: var(--lui-text-base);
      }
      :host([size='lg']) {
        font-size: var(--lui-text-lg);
      }
      :host([size='xl']) {
        font-size: var(--lui-text-xl);
        line-height: var(--lui-leading-snug);
      }
      :host([tone='secondary']) {
        color: var(--lui-text-secondary);
      }
      :host([tone='muted']) {
        color: var(--lui-text-muted);
      }
      :host([tone='accent']) {
        color: var(--lui-accent-text);
      }
      :host([tone='success']) {
        color: var(--lui-success-text);
      }
      :host([tone='warning']) {
        color: var(--lui-warning-text);
      }
      :host([tone='danger']) {
        color: var(--lui-danger-text);
      }
      :host([tone='info']) {
        color: var(--lui-info-text);
      }
      :host([weight='medium']) {
        font-weight: var(--lui-font-weight-medium);
      }
      :host([weight='semibold']) {
        font-weight: var(--lui-font-weight-semibold);
      }
      :host([weight='bold']) {
        font-weight: var(--lui-font-weight-bold);
      }
      :host([tabular]) {
        font-variant-numeric: tabular-nums;
      }
      :host([align='start']) {
        text-align: start;
      }
      :host([align='center']) {
        text-align: center;
      }
      :host([align='end']) {
        text-align: end;
      }
      .base {
        margin: 0;
        font: inherit;
        color: inherit;
        text-wrap: pretty;
      }
      :host([truncate]) .base {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  @property({ type: String, reflect: true })
  as: TextTag = 'p';

  @property({ type: String, reflect: true })
  size: TextSize = 'md';

  @property({ type: String, reflect: true })
  tone: TextTone = 'primary';

  @property({ type: String, reflect: true })
  weight: TextWeight = 'regular';

  @property({ type: Boolean, reflect: true })
  tabular = false;

  @property({ type: Boolean, reflect: true })
  truncate = false;

  @property({ type: String, reflect: true })
  align: TextAlign = 'start';

  override render() {
    switch (this.as) {
      case 'span':
        return html`<span part="base" class="base"><slot></slot></span>`;
      case 'div':
        return html`<div part="base" class="base"><slot></slot></div>`;
      case 'small':
        return html`<small part="base" class="base"><slot></slot></small>`;
      case 'strong':
        return html`<strong part="base" class="base"><slot></slot></strong>`;
      case 'em':
        return html`<em part="base" class="base"><slot></slot></em>`;
      default:
        return html`<p part="base" class="base"><slot></slot></p>`;
    }
  }
}

registerElement('lui-text', LuiText);

declare global {
  interface HTMLElementTagNameMap {
    'lui-text': LuiText;
  }
}
