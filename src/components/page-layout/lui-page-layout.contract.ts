import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.page-layout',
    name: 'PageLayout',
    description: 'Structured content layout organizing page header, constrained main body, and optional footer.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-page-layout',
    entrypoint: '@simplelambda/lambdaui/page-layout',
    kind: 'layout',
    stability: 'beta',
  },
  properties: [
    { name: 'maxWidth', concept: 'layout', type: 'enum', description: 'Content measure preset.', default: 'lg', allowedValues: ['sm', 'md', 'lg', 'full'], attribute: 'max-width', reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: 'header', description: 'Top page header (e.g. <lui-page-header>).', cardinality: 'optional' },
    { name: '', description: 'Main page sections.', cardinality: 'multiple' },
    { name: 'footer', description: 'Optional bottom actions or notes.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-space-6', layer: 'global', description: 'Section gap.' }], parts: [{ name: 'base', description: 'Constrained page container.' }] },
  composition: { replaceableRegions: ['header', '', 'footer'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Centered max-width vertical stack.', multiline: true, resizable: false, overflow: 'visible' },
});
