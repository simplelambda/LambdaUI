import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

import { layoutAlignments, layoutGaps } from '../../core/layout.js';

export const contract = defineContract({
  identity: {
    id: 'lui.grid',
    name: 'Grid',
    description: 'CSS Grid layout primitive supporting fixed column counts or responsive auto-fit tracks.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-grid',
    entrypoint: '@simplelambda/lambdaui/grid',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [
    { name: 'columns', concept: 'layout', type: 'string', description: 'Number of equal columns (e.g. "3") or "auto".', default: 'auto', reflectsAttribute: true, visuallyEditable: true },
    { name: 'minItemWidth', concept: 'layout', type: 'length', description: 'Minimum track width when columns="auto".', default: '15rem', attribute: 'min-item-width', reflectsAttribute: true, visuallyEditable: true },
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between cells.', default: '4', allowedValues: layoutGaps, reflectsAttribute: true, visuallyEditable: true },
    { name: 'align', concept: 'layout', type: 'enum', description: 'Block-axis alignment of items within each grid cell.', default: 'stretch', allowedValues: layoutAlignments, reflectsAttribute: true, visuallyEditable: true },
    { name: 'justify', concept: 'layout', type: 'enum', description: 'Inline-axis alignment of items within each grid cell.', default: 'stretch', allowedValues: ['start', 'center', 'end', 'stretch'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'width', concept: 'layout', type: 'enum', description: 'Auto participates in the parent layout. Fit shrink-wraps to content.', default: 'auto', allowedValues: ['auto', 'fit'], reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Grid items.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'grid',
    tokens: [{ name: '--lui-space-4', layer: 'global', description: 'Default grid gap.' }],
    parts: [],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Standard CSS Grid container.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
});
