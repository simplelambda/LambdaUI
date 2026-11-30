/**
 * Example of an external third-party component (`<acme-status-card>`) built
 * outside LambdaUI's core using only public LambdaUI design tokens, components,
 * and the public Component Contract types.
 */
import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../src/core/index.js';
import { defineContract, CONTRACT_VERSION } from '../../src/contract/types.js';
import '../../src/components/badge/index.js';
import '../../src/components/text/index.js';

export const acmeStatusCardContract = defineContract({
  identity: {
    id: 'acme.status-card',
    name: 'AcmeStatusCard',
    description: 'External status summary card built with LambdaUI tokens and components.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@acme/ui-extras',
    tagName: 'acme-status-card',
    entrypoint: '@acme/ui-extras/status-card',
    stability: 'stable',
  },
  properties: [
    { name: 'heading', concept: 'content', type: 'string', description: 'Card title.', default: 'System status', reflectsAttribute: true, translatable: true },
    { name: 'status', concept: 'content', type: 'string', description: 'Status badge label.', default: 'Operational', reflectsAttribute: true, translatable: true },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Badge semantic tone.', default: 'success', allowedValues: ['neutral', 'success', 'warning', 'danger'], reflectsAttribute: true },
  ],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Summary body text.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-surface', layer: 'semantic', description: 'Card background.' },
      { name: '--lui-border', layer: 'semantic', description: 'Card border.' },
    ],
    parts: [{ name: 'card', description: 'Outer card surface.' }],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Fills container width.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
});

export class AcmeStatusCard extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; }
      .card {
        display: flex;
        flex-direction: column;
        gap: var(--lui-space-2);
        padding: var(--lui-surface-padding);
        background: var(--lui-surface);
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-lg);
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--lui-space-2);
      }
    `,
  ];

  @property({ type: String, reflect: true }) heading = 'System status';
  @property({ type: String, reflect: true }) status = 'Operational';
  @property({ type: String, reflect: true }) tone: 'neutral' | 'success' | 'warning' | 'danger' = 'success';

  override render() {
    return html`
      <section part="card" class="card">
        <div class="header">
          <lui-text weight="semibold">${this.heading}</lui-text>
          <lui-badge tone=${this.tone}>${this.status}</lui-badge>
        </div>
        <lui-text size="sm" tone="secondary"><slot></slot></lui-text>
      </section>
    `;
  }
}

registerElement('acme-status-card', AcmeStatusCard);
