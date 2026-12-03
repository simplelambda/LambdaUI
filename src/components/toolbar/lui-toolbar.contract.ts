import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

import { layoutAlignments, layoutDistributions, layoutGaps } from '../../core/layout.js';

export const contract = defineContract({
  identity: {
    id: 'lui.toolbar',
    name: 'Toolbar',
    description: 'Accessible action toolbar with role="toolbar", start, center and end regions and arrow-key navigation.',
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
    { name: 'align', concept: 'layout', type: 'enum', description: 'Cross-axis alignment. Auto centers horizontal controls and stretches vertical controls.', default: 'auto', allowedValues: ['auto', ...layoutAlignments], reflectsAttribute: true, visuallyEditable: true },
    { name: 'justify', concept: 'layout', type: 'enum', description: 'Main-axis distribution. Auto places named regions at their logical positions.', default: 'auto', allowedValues: ['auto', ...layoutDistributions], reflectsAttribute: true, visuallyEditable: true },
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between controls and regions.', default: '2', allowedValues: [...layoutGaps], reflectsAttribute: true, visuallyEditable: true },
    { name: 'wrap', concept: 'layout', type: 'enum', description: 'Whether controls and regions can wrap.', default: 'wrap', allowedValues: ['wrap', 'nowrap'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'overflow', concept: 'layout', type: 'enum', description: 'Auto provides scrolling when the bar is constrained.', default: 'visible', allowedValues: ['visible', 'auto'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'variant', concept: 'variant', type: 'enum', description: 'Plain integrates the toolbar into its surrounding surface.', default: 'default', allowedValues: ['default', 'plain'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'padding', concept: 'layout', type: 'enum', description: 'Internal spacing preset.', default: 'md', allowedValues: ['none', 'sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: '', description: 'Leading controls, text and optional action groups.', cardinality: 'multiple' },
    { name: 'center', description: 'Controls or information in the middle region.', cardinality: 'multiple' },
    { name: 'end', description: 'Controls or information in the trailing region.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-toolbar-background', layer: 'component', description: 'Bar background.' },
      { name: '--lui-toolbar-border', layer: 'component', description: 'Bar border shorthand.' },
      { name: '--lui-toolbar-radius', layer: 'component', description: 'Bar corner radius.' },
      { name: '--lui-toolbar-padding', layer: 'component', description: 'Bar padding shorthand.' },
      { name: '--lui-toolbar-gap', layer: 'component', description: 'Spacing within and between regions.' },
    ],
    parts: [
      { name: 'base', description: 'Toolbar container.' },
      { name: 'start', description: 'Leading cluster when named regions are used.' },
      { name: 'center', description: 'Middle cluster.' },
      { name: 'end', description: 'Trailing cluster.' },
    ],
  },
  composition: { replaceableRegions: ['', 'center', 'end'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['auto', 'fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Logical flex distribution of controls and named clusters.', multiline: true, resizable: false, overflow: 'visible' },
});
