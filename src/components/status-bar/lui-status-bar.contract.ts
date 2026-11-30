import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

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
  properties: [],
  states: [],
  events: [],
  slots: [
    { name: '', description: 'Leading status items.', cardinality: 'multiple' },
    { name: 'end', description: 'Trailing status items.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Bar background.' }], parts: [{ name: 'base', description: 'Status bar container.' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Horizontal status strip with start and end clusters.', multiline: false, resizable: false, overflow: 'hidden' },
});
