import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.drawer',
    name: 'Drawer',
    description: 'Accessible slide-over panel built on native <dialog> supporting start/end placement, size presets, top-layer backdrop, and focus restoration.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-drawer',
    entrypoint: '@simplelambda/lambdaui/drawer',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Controls drawer visibility.', default: false, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'heading', concept: 'content', type: 'string', description: 'Drawer title linked via aria-labelledby.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'placement', concept: 'layout', type: 'enum', allowedValues: ['start', 'end'], description: 'Edge from which the drawer slides in.', default: 'end', reflectsAttribute: true, visuallyEditable: true },
    { name: 'size', concept: 'appearance', type: 'enum', allowedValues: ['sm', 'md', 'lg'], description: 'Drawer width preset.', default: 'md', reflectsAttribute: true, visuallyEditable: true },
    { name: 'closeLabel', concept: 'content', type: 'string', description: 'Accessible label for the close button.', default: 'Close drawer', attribute: 'close-label', translatable: true },
    { name: 'closeOnBackdrop', concept: 'config', type: 'boolean', description: 'Closes drawer when clicking outside.', default: true, attribute: 'close-on-backdrop' },
  ],
  states: [
    { name: 'open', kind: 'functional', description: 'Drawer is open in the top layer.', controllable: true, observable: true, previewable: true, property: 'open' },
  ],
  events: [
    { name: 'lui-open', standard: false, description: 'Emitted when drawer opens.', when: 'Drawer transitions to open.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-close', standard: false, description: 'Emitted when drawer closes.', when: 'Drawer closes via button, Escape, or backdrop.', type: 'CustomEvent<{ reason: string }>', payloadSchema: { type: 'object', properties: { reason: { type: 'string' } }, required: ['reason'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
  ],
  methods: [
    { name: 'show', description: 'Opens the drawer.' },
    { name: 'hide', description: 'Closes the drawer.' },
  ],
  slots: [
    { name: '', description: 'Scrollable drawer body content.', cardinality: 'multiple' },
    { name: 'footer', description: 'Optional sticky footer actions.', cardinality: 'optional' },
  ],
  styles: {
    hostDisplay: 'contents',
    tokens: [{ name: '--lui-surface-overlay', layer: 'semantic', description: 'Drawer surface background.' }],
    parts: [
      { name: 'dialog', description: 'Native <dialog> panel.' },
      { name: 'header', description: 'Drawer header.' },
      { name: 'body', description: 'Scrollable body.' },
      { name: 'footer', description: 'Optional footer.' },
    ],
  },
  layout: { intrinsicSize: 'fixed', sizingModes: ['fixed'], canGrow: false, canShrink: false, flexGridBehavior: 'Top-layer slide-over panel.', multiline: true, resizable: false, overflow: 'hidden' },
});
