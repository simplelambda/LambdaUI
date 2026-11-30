import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.switch',
    name: 'Switch',
    description: 'Form-associated binary toggle switch with role="switch" and unified label hit target.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-switch',
    entrypoint: '@simplelambda/lambdaui/switch',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'checked', concept: 'state', type: 'boolean', description: 'Whether the switch is on.', default: false, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'defaultChecked', concept: 'config', type: 'boolean', description: 'Initial state restored on form reset.', default: false, attribute: 'default-checked' },
    { name: 'value', concept: 'config', type: 'string', description: 'Value submitted when checked.', default: 'on', reflectsAttribute: true },
    { name: 'name', concept: 'config', type: 'string', description: 'Form field name.', default: '', reflectsAttribute: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Switch size.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible label when no visible slotted text is provided.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables interaction.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [
    { name: 'checked', kind: 'functional', description: 'Switch is toggled on.', controllable: true, observable: true, previewable: true, property: 'checked' },
    { name: 'disabled', kind: 'functional', description: 'Switch is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-change', standard: false, description: 'Fired when toggled by user.', when: 'User clicks or presses Space.', type: 'CustomEvent<{ checked: boolean; value: string }>', payloadSchema: { type: 'object', properties: { checked: { type: 'boolean' }, value: { type: 'string' } }, required: ['checked', 'value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'checked', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  methods: [
    { name: 'focus', description: 'Focuses the internal switch input.' },
    { name: 'blur', description: 'Blurs the internal switch input.' },
  ],
  slots: [{ name: '', description: 'Visible label text.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Active track colour.' }],
    parts: [
      { name: 'base', description: 'Wrapping <label>.' },
      { name: 'track', description: 'Switch track.' },
      { name: 'thumb', description: 'Switch thumb.' },
    ],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto'],
    canGrow: false,
    canShrink: true,
    flexGridBehavior: 'Inline-flex switch with unified label hit target.',
    multiline: true,
    resizable: false,
    overflow: 'wrap',
  },
});
