import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.textarea',
    name: 'Textarea',
    description: 'Form-associated multi-line text input with resize control and constraint validation.',
    category: 'inputs',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-textarea',
    entrypoint: '@simplelambda/lambdaui/textarea',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'string', description: 'Current text value.', default: '', bindable: true, visuallyEditable: true },
    { name: 'defaultValue', concept: 'content', type: 'string', description: 'Initial value restored on form reset.', default: '', attribute: 'default-value' },
    { name: 'placeholder', concept: 'content', type: 'string', description: 'Hint text when empty.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'rows', concept: 'layout', type: 'number', description: 'Visible text lines.', default: 4, min: 1, max: 40, reflectsAttribute: true, visuallyEditable: true },
    { name: 'resize', concept: 'layout', type: 'enum', description: 'CSS resize behaviour.', default: 'vertical', allowedValues: ['none', 'vertical', 'horizontal', 'both'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'name', concept: 'config', type: 'string', description: 'Form field name.', default: '', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible name (aria-label).', default: '', reflectsAttribute: true, translatable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables editing.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'readonly', concept: 'state', type: 'boolean', description: 'Read-only mode.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'required', concept: 'config', type: 'boolean', description: 'Requires non-empty value.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'invalid', concept: 'state', type: 'boolean', description: 'Displays error state.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'maxlength', concept: 'config', type: 'number', description: 'Maximum character length.', nullable: true },
    { name: 'requiredMessage', concept: 'content', type: 'string', description: 'Validation message when required and empty.', default: 'This field is required.', attribute: 'required-message', translatable: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Textarea is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
    { name: 'readonly', kind: 'functional', description: 'Textarea is read-only.', controllable: true, observable: true, previewable: true, property: 'readonly' },
    { name: 'invalid', kind: 'functional', description: 'Textarea is invalid.', controllable: true, observable: true, previewable: true, property: 'invalid' },
  ],
  events: [
    { name: 'lui-input', standard: false, description: 'Fired on each edit.', when: 'User types or pastes.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-change', standard: false, description: 'Fired when value is committed.', when: 'Textarea blurs after edit.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  methods: [
    { name: 'focus', description: 'Focuses the native textarea.' },
    { name: 'blur', description: 'Blurs the native textarea.' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-surface', layer: 'semantic', description: 'Background colour.' },
      { name: '--lui-border-strong', layer: 'semantic', description: 'Border colour.' },
    ],
    parts: [{ name: 'textarea', description: 'The native <textarea> element.' }],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fixed', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Fills inline width; vertically resizable by default.',
    multiline: true,
    resizable: true,
    overflow: 'scroll',
  },
});
