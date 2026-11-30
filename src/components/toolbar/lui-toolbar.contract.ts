import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.toolbar',
    name: 'Toolbar',
    description: 'Accessible action toolbar with role="toolbar", start/end regions, and arrow-key roving focus.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-toolbar',
    entrypoint: '@simplelambda/lambdaui/toolbar',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible toolbar name (aria-label).', default: 'Toolbar', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'orientation', concept: 'layout', type: 'enum', description: 'Toolbar stacking axis.', default: 'horizontal', allowedValues: ['horizontal', 'vertical'], reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: '', description: 'Primary toolbar controls.', cardinality: 'multiple' },
    { name: 'end', description: 'Trailing toolbar controls aligned to inline-end.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Toolbar background.' }], parts: [{ name: 'base', description: 'The role="toolbar" element.' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Flex bar with start and end control clusters.', multiline: false, resizable: false, overflow: 'visible' },
});
