import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.toggle-button',
    name: 'ToggleButton',
    description: 'Stateful pressable button exposing aria-pressed and emitting lui-change.',
    category: 'actions',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-toggle-button',
    entrypoint: '@simplelambda/lambdaui/toggle-button',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'pressed', concept: 'state', type: 'boolean', description: 'Whether the button is currently pressed.', default: false, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Control height.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Prevents toggling.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [
    { name: 'pressed', kind: 'functional', description: 'Toggle button is active.', controllable: true, observable: true, previewable: true, property: 'pressed' },
    { name: 'disabled', kind: 'functional', description: 'Toggle button is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-change', standard: false, description: 'Fired when pressed state toggles.', when: 'User clicks or presses Enter/Space.', type: 'CustomEvent<{ pressed: boolean }>', payloadSchema: { type: 'object', properties: { pressed: { type: 'boolean' } }, required: ['pressed'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'pressed', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  methods: [
    { name: 'focus', description: 'Focuses the button.' },
    { name: 'blur', description: 'Blurs the button.' },
  ],
  slots: [
    { name: '', description: 'Button label.', cardinality: 'multiple' },
    { name: 'start', description: 'Optional leading icon.', cardinality: 'optional' },
  ],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-accent-subtle', layer: 'semantic', description: 'Pressed background colour.' }],
    parts: [{ name: 'base', description: 'The native <button> element.' }],
  },
  layout: {
    intrinsicSize: 'control-height',
    sizingModes: ['auto'],
    canGrow: false,
    canShrink: true,
    flexGridBehavior: 'Inline-flex button.',
    multiline: false,
    resizable: false,
    overflow: 'ellipsis',
  },
});
