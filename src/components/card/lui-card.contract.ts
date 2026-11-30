import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.card',
    name: 'Card',
    description: 'Structured surface container with optional header, body, and footer slots.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-card',
    entrypoint: '@simplelambda/lambdaui/card',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'elevated', concept: 'appearance', type: 'boolean', description: 'Applies subtle elevation shadow.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: 'header', description: 'Optional card header.', cardinality: 'optional' },
    { name: '', description: 'Main card body content.', cardinality: 'multiple' },
    { name: 'footer', description: 'Optional card footer actions.', cardinality: 'optional' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-surface', layer: 'semantic', description: 'Card background.' },
      { name: '--lui-border', layer: 'semantic', description: 'Card border.' },
    ],
    parts: [
      { name: 'base', description: 'Outer card wrapper.' },
      { name: 'header', description: 'Header region.' },
      { name: 'body', description: 'Body region.' },
      { name: 'footer', description: 'Footer region.' },
    ],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Flex column card with container query readiness.',
    multiline: true,
    resizable: false,
    overflow: 'hidden',
  },
});
