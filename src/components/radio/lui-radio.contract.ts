import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.radio',
    name: 'Radio',
    description: 'Single radio option intended for use inside <lui-radio-group>.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-radio',
    entrypoint: '@simplelambda/lambdaui/radio',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'config', type: 'string', description: 'Option value submitted by the owning radio group.', default: '', reflectsAttribute: true },
    { name: 'checked', concept: 'state', type: 'boolean', description: 'Whether this radio option is selected.', default: false, reflectsAttribute: true, bindable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Prevents selecting this radio option.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'tabIndexValue', label: 'Roving tabindex', concept: 'config', group: 'advanced', exposure: 'technical', type: 'number', description: 'Internal roving tabindex coordinated by <lui-radio-group>; not intended for direct consumer configuration.', default: 0, visuallyEditable: false, bindable: false },
  ],
  states: [
    { name: 'checked', kind: 'functional', description: 'Radio is selected.', controllable: true, observable: true, previewable: true, property: 'checked' },
    { name: 'disabled', kind: 'functional', description: 'Radio is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-radio-select', standard: false, description: 'Internal/bubble notification emitted when selected.', when: 'User selects this radio.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  methods: [
    { name: 'focus', description: 'Focuses the radio control.' },
    { name: 'blur', description: 'Blurs the radio control.' },
  ],
  slots: [{ name: '', description: 'Visible option label.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Selected ring and dot colour.' }],
    parts: [
      { name: 'base', description: 'The interactive radio row.' },
      { name: 'control', description: 'The circular radio indicator.' },
    ],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto'],
    canGrow: false,
    canShrink: true,
    flexGridBehavior: 'Inline-flex option.',
    multiline: true,
    resizable: false,
    overflow: 'wrap',
  },
});
