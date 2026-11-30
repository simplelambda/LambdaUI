import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.tab-panel',
    name: 'TabPanel',
    description: 'Individual tab panel hosted inside <lui-tabs>.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-tab-panel',
    entrypoint: '@simplelambda/lambdaui/tab-panel',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'config', type: 'string', description: 'Unique tab value.', default: '', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Tab button label.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables selecting this tab.', default: false, reflectsAttribute: true },
    { name: 'active', concept: 'state', type: 'boolean', description: 'Synced by parent <lui-tabs>.', default: false, reflectsAttribute: true },
  ],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Panel content.', cardinality: 'multiple' }],
  styles: { hostDisplay: 'block', tokens: [], parts: [{ name: 'base', description: 'The role="tabpanel" element.' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Block panel hidden when inactive.', multiline: true, resizable: false, overflow: 'visible' },
  editor: {
    category: 'navigation',
    icon: 'layers',
    description: 'Individual tab panel hosted inside Tabs.',
    compositionConstraints: { allowedParents: ['lui-tabs'] },
  },
});
