import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

import { layoutDistributions, layoutGaps } from '../../core/layout.js';

export const contract = defineContract({
  identity: {
    id: 'lui.status-bar',
    name: 'StatusBar',
    description: 'Compact bottom status strip for workspaces and desktop applications.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-status-bar',
    entrypoint: '@simplelambda/lambdaui/status-bar',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [
    { name: 'justify', concept: 'layout', type: 'enum', description: 'Distribution of the leading and trailing clusters.', default: 'between', allowedValues: layoutDistributions, reflectsAttribute: true, visuallyEditable: true },
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between status groups.', default: '4', allowedValues: layoutGaps, reflectsAttribute: true, visuallyEditable: true },
    { name: 'variant', concept: 'variant', type: 'enum', description: 'Plain removes the background and border.', default: 'default', allowedValues: ['default', 'plain'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'wrap', concept: 'layout', type: 'boolean', description: 'Lets the status items wrap in narrow containers.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: '', description: 'Leading status items.', cardinality: 'multiple' },
    { name: 'end', description: 'Trailing status items.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-surface', layer: 'semantic', description: 'Bar background.' },
      { name: '--lui-status-bar-gap', layer: 'component', description: 'Space between clusters.' },
    ],
    parts: [
      { name: 'base', description: 'Status bar container.' },
      { name: 'start', description: 'Leading cluster.' },
      { name: 'end', description: 'Trailing cluster.' },
    ],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Horizontal status strip with start and end clusters.', multiline: true, resizable: false, overflow: 'visible' },
});
