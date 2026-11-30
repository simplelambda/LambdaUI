import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.password-input',
    name: 'PasswordInput',
    description: 'Password input composing <lui-input> with an accessible visibility toggle.',
    category: 'inputs',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-password-input',
    entrypoint: '@simplelambda/lambdaui/password-input',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'string', description: 'Current password value.', default: '', bindable: true },
    { name: 'placeholder', concept: 'content', type: 'string', description: 'Placeholder text.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible name.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'name', concept: 'config', type: 'string', description: 'Form field name.', default: '', reflectsAttribute: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Control height.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables input.', default: false, reflectsAttribute: true },
    { name: 'required', concept: 'config', type: 'boolean', description: 'Requires non-empty value.', default: false, reflectsAttribute: true },
    { name: 'invalid', concept: 'state', type: 'boolean', description: 'Invalid state.', default: false, reflectsAttribute: true },
    { name: 'showLabel', concept: 'content', type: 'string', description: 'Accessible label for showing password.', default: 'Show password', attribute: 'show-label', translatable: true },
    { name: 'hideLabel', concept: 'content', type: 'string', description: 'Accessible label for hiding password.', default: 'Hide password', attribute: 'hide-label', translatable: true },
    { name: 'requiredMessage', concept: 'content', type: 'string', description: 'Validation message when required and empty.', default: 'This field is required.', attribute: 'required-message', translatable: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Input disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
    { name: 'invalid', kind: 'functional', description: 'Input invalid.', controllable: true, observable: true, previewable: true, property: 'invalid' },
  ],
  events: [
    { name: 'lui-input', standard: false, description: 'Fired on edit.', when: 'User types.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-change', standard: false, description: 'Fired on commit.', when: 'Input blurs.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Input background.' }],
    parts: [{ name: 'toggle', description: 'The visibility toggle button.' }],
  },
  composition: {
    components: ['lui-input', 'lui-icon'],
    exportedParts: [{ from: 'lui-input', part: 'base', as: 'input-base' }, { from: 'lui-input', part: 'input', as: 'input' }],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Fills inline width.',
    multiline: false,
    resizable: false,
    overflow: 'scroll',
  },
});
