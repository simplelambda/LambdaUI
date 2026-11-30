import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.surface',
    name: 'Surface',
    description: 'Themed container surface with configurable elevation, border, and density-aware padding.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-surface',
    entrypoint: '@simplelambda/lambdaui/surface',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [
    { name: 'variant', concept: 'variant', type: 'enum', description: 'Surface treatment.', default: 'default', allowedValues: ['default', 'subtle', 'elevated'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'padding', concept: 'layout', type: 'enum', description: 'Padding preset.', default: 'md', allowedValues: ['none', 'sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Surface contents.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-surface', layer: 'semantic', description: 'Default surface background.' },
      { name: '--lui-border', layer: 'semantic', description: 'Surface border.' },
    ],
    parts: [{ name: 'base', description: 'The surface container.' }],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Block surface.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
});
