import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.button-group',
    name: 'ButtonGroup',
    description: 'Groups related action buttons horizontally or vertically, optionally with attached borders.',
    category: 'actions',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-button-group',
    entrypoint: '@simplelambda/lambdaui/button-group',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'orientation', concept: 'layout', type: 'enum', description: 'Group axis.', default: 'horizontal', allowedValues: ['horizontal', 'vertical'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'attached', concept: 'appearance', type: 'boolean', description: 'Visually joins adjacent buttons without gap.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible group label (aria-label).', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: '',
      description: 'Grouped button elements.',
      allowedContent: '<lui-button>, <lui-icon-button>, <lui-toggle-button>, <lui-cycle-button>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-button', 'lui-icon-button', 'lui-toggle-button', 'lui-cycle-button'],
      cardinality: 'multiple',
    },
  ],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-space-2', layer: 'global', description: 'Gap when not attached.' }],
    parts: [{ name: 'base', description: 'The role="group" container.' }],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto'],
    canGrow: false,
    canShrink: true,
    flexGridBehavior: 'Inline-flex row or column.',
    multiline: false,
    resizable: false,
    overflow: 'visible',
  },
  editor: {
    category: 'actions',
    icon: 'layers',
    description: 'Groups related action buttons.',
    defaultInsertProps: { orientation: 'horizontal', attached: true },
    defaultInsertSlots: {
      '': [
        { tagName: 'lui-button', properties: { variant: 'outline', size: 'md' }, slots: { '': 'Left' } },
        { tagName: 'lui-button', properties: { variant: 'outline', size: 'md' }, slots: { '': 'Right' } },
      ],
    },
    compositionConstraints: {
      allowedChildren: ['lui-button', 'lui-icon-button', 'lui-toggle-button', 'lui-cycle-button'],
    },
  },
});
