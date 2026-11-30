import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.master-detail',
    name: 'MasterDetail',
    description: 'Responsive two-region list and detail layout adapting via container queries.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-master-detail',
    entrypoint: '@simplelambda/lambdaui/master-detail',
    kind: 'layout',
    stability: 'beta',
  },
  properties: [
    { name: 'masterWidth', concept: 'layout', type: 'length', description: 'Inline width of the master list pane on wide containers.', default: '20rem', attribute: 'master-width', reflectsAttribute: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: 'master', description: 'List or collection region.', cardinality: 'multiple' },
    { name: 'detail', description: 'Selected item detail region.', cardinality: 'multiple' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-border', layer: 'semantic', description: 'Separator border.' }], parts: [{ name: 'master', description: 'Master pane.' }, { name: 'detail', description: 'Detail pane.' }] },
  composition: { replaceableRegions: ['master', 'detail'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Side-by-side on containers >= 42rem, stacked below.', multiline: false, resizable: false, overflow: 'hidden' },
});
