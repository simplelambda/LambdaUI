import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.popover',
    name: 'Popover',
    description: 'Floating interactive panel anchored to a trigger using OverlayController.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-popover',
    entrypoint: '@simplelambda/lambdaui/popover',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Whether the popover panel is open.', default: false, reflectsAttribute: true, bindable: true },
    { name: 'placement', concept: 'layout', type: 'enum', description: 'Preferred floating placement.', default: 'bottom-start', allowedValues: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'right'], reflectsAttribute: true },
  ],
  states: [{ name: 'open', kind: 'functional', description: 'Popover is open.', controllable: true, observable: true, previewable: true, property: 'open' }],
  events: [
    { name: 'lui-open', standard: false, description: 'Emitted when opened.', when: 'Popover opens.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-close', standard: false, description: 'Emitted when closed.', when: 'Popover closes.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
  ],
  methods: [{ name: 'show', description: 'Opens the popover.' }, { name: 'hide', description: 'Closes the popover.' }],
  slots: [
    {
      name: 'trigger',
      description: 'Interactive trigger element.',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      cardinality: 'single',
      maxItems: 1,
    },
    { name: '', description: 'Popover panel content.', cardinality: 'multiple' },
  ],
  styles: { hostDisplay: 'inline-flex', tokens: [{ name: '--lui-surface-overlay', layer: 'semantic', description: 'Panel background.' }], parts: [{ name: 'panel', description: 'Floating panel box.' }] },
  layout: { intrinsicSize: 'content', sizingModes: ['auto'], canGrow: false, canShrink: false, flexGridBehavior: 'Inline-flex anchor with top-layer floating panel.', multiline: true, resizable: false, overflow: 'visible' },
  editor: {
    category: 'overlays',
    icon: 'layers',
    description: 'Floating interactive panel anchored to a trigger.',
    defaultInsertSlots: {
      trigger: [{ tagName: 'lui-button', properties: { variant: 'outline', size: 'md' }, slots: { '': 'Open popover' } }],
      '': 'Popover content.',
    },
  },
});
