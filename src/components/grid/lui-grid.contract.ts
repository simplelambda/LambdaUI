import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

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
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between cells.', default: '4', allowedValues: ['0', '1', '2', '3', '4', '5', '6', '8'], reflectsAttribute: true, visuallyEditable: true },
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
    sizingModes: ['fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Standard CSS Grid container.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
});
