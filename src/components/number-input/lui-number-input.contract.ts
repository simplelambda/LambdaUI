import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.number-input',
    name: 'NumberInput',
    description: 'Form-associated numeric stepper input with min/max/step clamping and accessible decrement/increment controls.',
    category: 'inputs',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-number-input',
    entrypoint: '@simplelambda/lambdaui/number-input',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'number', description: 'Current numeric value.', default: 0, bindable: true, visuallyEditable: true },
    { name: 'min', concept: 'config', type: 'number', description: 'Minimum allowed value.', nullable: true },
    { name: 'max', concept: 'config', type: 'number', description: 'Maximum allowed value.', nullable: true },
    { name: 'step', concept: 'config', type: 'number', description: 'Step increment.', default: 1, min: 0.0001 },
    { name: 'name', concept: 'config', type: 'string', description: 'Form field name.', default: '', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible input name.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'decreaseLabel', concept: 'content', type: 'string', description: 'Accessible label for decrement button.', default: 'Decrease value', attribute: 'decrease-label', translatable: true },
    { name: 'increaseLabel', concept: 'content', type: 'string', description: 'Accessible label for increment button.', default: 'Increase value', attribute: 'increase-label', translatable: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Control height.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables control.', default: false, reflectsAttribute: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-change', standard: false, description: 'Fired when numeric value changes.', when: 'User steps or commits a number.', type: 'CustomEvent<{ value: number }>', payloadSchema: { type: 'object', properties: { value: { type: 'number' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'inline-block',
    tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Control background.' }],
    parts: [
      { name: 'base', description: 'Stepper container.' },
      { name: 'input', description: 'Numeric input element.' },
    ],
  },
  layout: { intrinsicSize: 'control-height', sizingModes: ['auto', 'fixed', 'fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Compact numeric stepper with tabular numerals.', multiline: false, resizable: false, overflow: 'hidden' },
});
