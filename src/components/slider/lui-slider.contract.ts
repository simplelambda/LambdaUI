import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.slider',
    name: 'Slider',
    description: 'Form-associated range slider wrapping a native <input type="range"> with themed track and thumb.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-slider',
    entrypoint: '@simplelambda/lambdaui/slider',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'number', description: 'Current numeric value.', default: 50, bindable: true, visuallyEditable: true },
    { name: 'min', concept: 'config', type: 'number', description: 'Minimum value.', default: 0, reflectsAttribute: true },
    { name: 'max', concept: 'config', type: 'number', description: 'Maximum value.', default: 100, reflectsAttribute: true },
    { name: 'step', concept: 'config', type: 'number', description: 'Step increment.', default: 1, reflectsAttribute: true },
    { name: 'name', concept: 'config', type: 'string', description: 'Form field name.', default: '', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible name.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables slider.', default: false, reflectsAttribute: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Slider disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-input', standard: false, description: 'Fired continuously while dragging.', when: 'User drags thumb or presses arrow keys.', type: 'CustomEvent<{ value: number }>', payloadSchema: { type: 'object', properties: { value: { type: 'number' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-change', standard: false, description: 'Fired when user commits value.', when: 'Pointer released or key commit.', type: 'CustomEvent<{ value: number }>', payloadSchema: { type: 'object', properties: { value: { type: 'number' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Active track and thumb fill.' }],
    parts: [{ name: 'input', description: 'The native <input type="range"> element.' }],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill', 'fixed'], canGrow: true, canShrink: true, flexGridBehavior: 'Fills inline width.', multiline: false, resizable: false, overflow: 'visible' },
});
