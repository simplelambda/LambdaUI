import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.metric-card',
    name: 'MetricCard',
    description: 'Composite KPI summary card built with Card, Text, Badge, and tabular numerals.',
    category: 'data',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-metric-card',
    entrypoint: '@simplelambda/lambdaui/metric-card',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'label', concept: 'content', type: 'string', description: 'Metric label.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'value', concept: 'content', type: 'string', description: 'Formatted metric value (rendered with tabular numerals).', default: '', reflectsAttribute: true, visuallyEditable: true },
    { name: 'delta', concept: 'content', type: 'string', description: 'Optional trend badge text (e.g. "+12.4%").', default: '', reflectsAttribute: true, visuallyEditable: true },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Semantic tone of the trend badge.', default: 'neutral', allowedValues: ['neutral', 'accent', 'success', 'warning', 'danger', 'info'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'caption', concept: 'content', type: 'string', description: 'Optional helper caption below the value.', default: '', reflectsAttribute: true, translatable: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: 'icon',
      description: 'Optional trailing icon in the header.',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      cardinality: 'optional',
      maxItems: 1,
    },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Card surface.' }], parts: [{ name: 'value', description: 'The KPI value text.' }] },
  composition: { components: ['lui-card', 'lui-text', 'lui-badge'], exportedParts: [{ from: 'lui-card', part: 'base', as: 'card' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['auto', 'fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Responsive metric card suitable for lui-grid.', multiline: false, resizable: false, overflow: 'hidden' },
});
