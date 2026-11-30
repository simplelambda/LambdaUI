import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { CHART_DATA_SCHEMA, CHART_POINT_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.chart',
    name: 'Chart',
    description: 'Lightweight, theme-token-driven responsive SVG chart supporting line, bar, area, and donut visualizations with zero heavy third-party chart dependencies.',
    category: 'data',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-chart',
    entrypoint: '@simplelambda/lambdaui/chart',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'type', concept: 'variant', type: 'enum', description: 'Chart visualization type.', default: 'bar', allowedValues: ['bar', 'line', 'area', 'donut'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'data', concept: 'content', type: 'array', description: 'Array of { label, value, color? } data points.', default: [], bindable: true, visuallyEditable: true, schema: CHART_DATA_SCHEMA },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible chart title.', default: 'Chart', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'emptyMessage', concept: 'content', type: 'string', description: 'Message shown when data is empty.', default: 'No chart data', attribute: 'empty-message', translatable: true, visuallyEditable: true },
    { name: 'showLegend', concept: 'config', type: 'boolean', description: 'Displays legend items below the chart.', default: false, attribute: 'show-legend', reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [
    { name: 'lui-point-select', standard: false, description: 'Emitted when user activates a bar, point, or donut slice.', when: 'User clicks or presses Enter on a chart segment.', type: 'CustomEvent<{ point: ChartPoint; index: number }>', payloadSchema: { type: 'object', properties: { point: CHART_POINT_SCHEMA, index: { type: 'number' } }, required: ['point', 'index'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Primary series colour.' }],
    parts: [{ name: 'svg', description: 'The rendered SVG chart.' }],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Responsive SVG scaling cleanly to container width.', multiline: false, resizable: false, overflow: 'hidden' },
  editor: {
    category: 'data',
    icon: 'activity',
    description: 'Responsive SVG bar, line, area, and donut chart.',
    defaultInsertProps: {
      type: 'bar',
      label: 'Quarterly Metrics',
      showLegend: true,
      data: [
        { label: 'Q1', value: 42 },
        { label: 'Q2', value: 68 },
        { label: 'Q3', value: 55 },
        { label: 'Q4', value: 84 },
      ],
    },
  },
});
