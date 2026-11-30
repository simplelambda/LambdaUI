import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.rating',
    name: 'Rating',
    description: 'Accessible form-associated star rating control supporting keyboard navigation and configurable maximum score.',
    category: 'inputs',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-rating',
    entrypoint: '@simplelambda/lambdaui/rating',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'state', type: 'number', description: 'Current rating value (0 to max).', default: 0, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'max', concept: 'config', type: 'number', description: 'Maximum rating count.', default: 5, reflectsAttribute: true, visuallyEditable: true },
    { name: 'readonly', concept: 'state', type: 'boolean', description: 'Prevents user modification while keeping value visible.', default: false, reflectsAttribute: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables user interaction.', default: false, reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible radiogroup label.', default: 'Rating', reflectsAttribute: true, translatable: true },
  ],
  states: [],
  events: [
    { name: 'lui-change', standard: false, description: 'Emitted when the user selects a new rating.', when: 'User clicks or uses arrow keys to change score.', type: 'CustomEvent<{ value: number }>', payloadSchema: { type: 'object', properties: { value: { type: 'number' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-warning', layer: 'semantic', description: 'Filled star color.' }],
    parts: [
      { name: 'base', description: 'Radiogroup container.' },
      { name: 'star', description: 'Individual star button.' },
    ],
  },
  layout: { intrinsicSize: 'content', sizingModes: ['auto'], canGrow: false, canShrink: false, flexGridBehavior: 'Inline star rating row.', multiline: false, resizable: false, overflow: 'visible' },
});
