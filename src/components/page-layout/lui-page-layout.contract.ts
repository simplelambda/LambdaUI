import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

import { layoutGaps } from '../../core/layout.js';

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
    { name: 'align', concept: 'layout', type: 'enum', description: 'Logical position of the constrained content.', default: 'center', allowedValues: ['start', 'center', 'end'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between page sections.', default: '6', allowedValues: layoutGaps, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: 'header', description: 'Top page header (e.g. <lui-page-header>).', cardinality: 'optional' },
    { name: '', description: 'Main page sections.', cardinality: 'multiple' },
    { name: 'footer', description: 'Optional bottom actions or notes.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-page-layout-gap', layer: 'component', description: 'Section gap.' }], parts: [{ name: 'base', description: 'Constrained page container.' }] },
  composition: { replaceableRegions: ['header', '', 'footer'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Centered max-width vertical stack.', multiline: true, resizable: false, overflow: 'visible' },
});
