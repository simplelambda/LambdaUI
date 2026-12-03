import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.icon-button',
    name: 'IconButton',
    description: 'Square icon-only action button that requires an accessible label.',
    category: 'actions',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-icon-button',
    entrypoint: '@simplelambda/lambdaui/icon-button',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'icon', concept: 'content', type: 'string', description: 'Registered icon name.', default: '', reflectsAttribute: true, visuallyEditable: true, editor: { control: 'icon' } },
    { name: 'label', concept: 'content', type: 'string', description: 'Required accessible name (aria-label).', default: '', required: true, reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'variant', concept: 'variant', type: 'enum', description: 'Visual treatment.', default: 'ghost', allowedValues: ['solid', 'outline', 'ghost'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Semantic intent.', default: 'neutral', allowedValues: ['primary', 'neutral', 'success', 'warning', 'danger'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Square control size.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables interaction.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'loading', concept: 'state', type: 'boolean', description: 'Shows loading spinner.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'toggle', concept: 'config', type: 'boolean', description: 'Enables pressed-state semantics and toggling on activation.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'pressed', concept: 'state', type: 'boolean', description: 'Selected state when toggle is enabled.', default: false, reflectsAttribute: true, visuallyEditable: true, bindable: true },
    { name: 'tooltip', concept: 'content', type: 'string', description: 'Native tooltip text. Defaults to the label. An empty string suppresses the native tooltip.', translatable: true, visuallyEditable: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Button is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
    { name: 'loading', kind: 'functional', description: 'Button is loading.', controllable: true, observable: true, previewable: true, property: 'loading' },
    { name: 'pressed', kind: 'functional', description: 'Toggle button is selected.', controllable: true, observable: true, previewable: true, property: 'pressed' },
  ],
  events: [
    { name: 'click', standard: true, description: 'Native click event.', when: 'Activated by pointer or keyboard.', type: 'MouseEvent', bubbles: true, composed: true, cancelable: true, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-change', standard: false, description: 'Fired when the toggle button changes its pressed state.', when: 'Activation while toggle is enabled.', type: 'CustomEvent<{ pressed: boolean }>', payloadSchema: { type: 'object', properties: { pressed: { type: 'boolean' } }, required: ['pressed'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'pressed', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  methods: [
    { name: 'focus', description: 'Focuses the button.' },
    { name: 'blur', description: 'Blurs the button.' },
  ],
  slots: [{ name: '', description: 'Optional custom icon slot when not using the icon prop.', cardinality: 'optional' }],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-control-height-md', layer: 'global', description: 'Square button dimension.' }],
    parts: [{ name: 'base', description: 'The native <button> element.' }],
  },
  layout: {
    intrinsicSize: 'fixed',
    sizingModes: ['fixed'],
    canGrow: false,
    canShrink: false,
    flexGridBehavior: 'Fixed square control matching standard button height.',
    multiline: false,
    resizable: false,
    overflow: 'hidden',
  },
});
