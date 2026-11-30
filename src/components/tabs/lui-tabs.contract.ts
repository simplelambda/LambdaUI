import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.tabs',
    name: 'Tabs',
    description: 'Accessible tabbed view switching between <lui-tab-panel> children with keyboard roving focus and underline indicator.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-tabs',
    entrypoint: '@simplelambda/lambdaui/tabs',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'state', type: 'string', description: 'Active tab value.', default: '', reflectsAttribute: true, bindable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible tablist name.', default: 'Tabs', reflectsAttribute: true, translatable: true },
  ],
  states: [],
  events: [
    { name: 'lui-change', standard: false, description: 'Fired when user activates a tab.', when: 'User clicks or navigates with arrow keys.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    {
      name: '',
      description: '<lui-tab-panel> elements.',
      allowedContent: '<lui-tab-panel>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-tab-panel'],
      cardinality: 'multiple',
      defaultNodes: [
        { tagName: 'lui-tab-panel', properties: { value: 'overview', label: 'Overview' }, slots: { '': 'Overview panel content.' } },
        { tagName: 'lui-tab-panel', properties: { value: 'details', label: 'Details' }, slots: { '': 'Details panel content.' } },
      ],
    },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Active tab indicator bar.' }],
    parts: [
      { name: 'tablist', description: 'The role="tablist" bar.' },
      { name: 'tab', description: 'Individual tab button.' },
    ],
  },
  composition: { components: ['lui-tab-panel'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Scrollable horizontal tablist above active panel.', multiline: false, resizable: false, overflow: 'scroll' },
  editor: {
    category: 'navigation',
    icon: 'layers',
    description: 'Accessible tabbed view switching between TabPanel children.',
    defaultInsertProps: { value: 'overview', label: 'Tabs' },
    defaultInsertSlots: {
      '': [
        { tagName: 'lui-tab-panel', properties: { value: 'overview', label: 'Overview' }, slots: { '': 'Overview panel content.' } },
        { tagName: 'lui-tab-panel', properties: { value: 'details', label: 'Details' }, slots: { '': 'Details panel content.' } },
      ],
    },
    compositionConstraints: { allowedChildren: ['lui-tab-panel'] },
  },
});
