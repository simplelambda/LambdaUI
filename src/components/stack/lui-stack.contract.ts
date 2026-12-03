import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

import { layoutAlignments, layoutDistributions, layoutGaps } from '../../core/layout.js';

export const contract = defineContract({
  identity: {
    id: 'lui.stack',
    name: 'Stack',
    description: 'Flexbox layout primitive arranging children along a vertical or horizontal axis with token spacing.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-stack',
    entrypoint: '@simplelambda/lambdaui/stack',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [
    { name: 'direction', concept: 'layout', type: 'enum', description: 'Flex direction.', default: 'column', allowedValues: ['column', 'row'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between items.', default: '3', allowedValues: layoutGaps, reflectsAttribute: true, visuallyEditable: true },
    { name: 'align', concept: 'layout', type: 'enum', description: 'Cross-axis alignment.', default: 'stretch', allowedValues: layoutAlignments, reflectsAttribute: true, visuallyEditable: true },
    { name: 'justify', concept: 'layout', type: 'enum', description: 'Main-axis distribution.', default: 'start', allowedValues: layoutDistributions, reflectsAttribute: true, visuallyEditable: true },
    { name: 'wrap', concept: 'layout', type: 'boolean', description: 'Allows items to wrap onto multiple lines.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'width', concept: 'layout', type: 'enum', description: 'Auto participates in the parent layout. Fit shrink-wraps to content.', default: 'auto', allowedValues: ['auto', 'fit'], reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Stacked children.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'flex',
    tokens: [{ name: '--lui-space-3', layer: 'global', description: 'Default gap.' }],
    parts: [],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Standard CSS Flexbox container.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
});
