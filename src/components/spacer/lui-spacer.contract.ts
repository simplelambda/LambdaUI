import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.spacer',
    name: 'Spacer',
    description: 'Flexible empty space pushing sibling elements apart inside a flex container.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-spacer',
    entrypoint: '@simplelambda/lambdaui/spacer',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [],
  states: [],
  events: [],
  slots: [],
  styles: { hostDisplay: 'block', tokens: [], parts: [] },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'flex: 1 1 auto inside flex containers.',
    multiline: false,
    resizable: false,
    overflow: 'hidden',
  },
});
