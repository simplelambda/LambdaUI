import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.radio-group',
    name: 'RadioGroup',
    description: 'Form-associated single-selection radio group with roving arrow-key navigation.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-radio-group',
    entrypoint: '@simplelambda/lambdaui/radio-group',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'string', description: 'Currently selected radio value.', default: '', reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'name', concept: 'config', type: 'string', description: 'Form field name.', default: '', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible radiogroup label.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'orientation', concept: 'layout', type: 'enum', description: 'Layout direction of radios.', default: 'vertical', allowedValues: ['vertical', 'horizontal'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables all radios in the group.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'required', concept: 'config', type: 'boolean', description: 'Requires a selection for form validity.', default: false, reflectsAttribute: true },
    { name: 'requiredMessage', concept: 'content', type: 'string', description: 'Validation message when required and unselected.', default: 'Please select an option.', attribute: 'required-message', translatable: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Group is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-change', standard: false, description: 'Emitted when the selected radio changes.', when: 'User clicks or navigates with arrow keys.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    {
      name: '',
      description: '<lui-radio> elements.',
      allowedContent: '<lui-radio>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-radio'],
      cardinality: 'multiple',
    },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-space-2', layer: 'global', description: 'Gap between radio options.' }],
    parts: [{ name: 'base', description: 'The role="radiogroup" container.' }],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto', 'fill'],
    canGrow: false,
    canShrink: true,
    flexGridBehavior: 'Flex column or row of radio items.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
  editor: {
    category: 'selection',
    icon: 'check-circle',
    description: 'Single-selection radio group with roving keyboard focus.',
    defaultInsertProps: { label: 'Plan tier', value: 'standard', orientation: 'vertical' },
    defaultInsertSlots: {
      '': [
        { tagName: 'lui-radio', properties: { value: 'standard' }, slots: { '': 'Standard' } },
        { tagName: 'lui-radio', properties: { value: 'pro' }, slots: { '': 'Pro' } },
      ],
    },
    compositionConstraints: { allowedChildren: ['lui-radio'] },
  },
});
