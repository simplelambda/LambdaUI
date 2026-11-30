import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.divider',
    name: 'Divider',
    description: 'Semantic visual separator between sections or inline groups.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-divider',
    entrypoint: '@simplelambda/lambdaui/divider',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [
    {
      name: 'orientation',
      concept: 'layout',
      type: 'enum',
      description: 'Axis of the separator.',
      default: 'horizontal',
      allowedValues: ['horizontal', 'vertical'],
      reflectsAttribute: true,
      visuallyEditable: true,
    },
  ],
  states: [],
  events: [],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-border', layer: 'semantic', description: 'Line colour.' }],
    parts: [{ name: 'base', description: 'The separator element.' }],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: '1px horizontal rule or self-stretching vertical rule inside flex.',
    multiline: false,
    resizable: false,
    overflow: 'hidden',
  },
});
