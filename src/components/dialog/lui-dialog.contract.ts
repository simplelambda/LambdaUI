import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.dialog',
    name: 'Dialog',
    description: 'Accessible modal dialog built on native <dialog> with showModal(), top-layer backdrop, scroll containment, and focus restoration.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-dialog',
    entrypoint: '@simplelambda/lambdaui/dialog',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Controls whether the modal dialog is open.', default: false, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'heading', concept: 'content', type: 'string', description: 'Dialog title linked via aria-labelledby.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'size', concept: 'appearance', type: 'enum', allowedValues: ['sm', 'md', 'lg', 'full'], description: 'Dialog width preset (compact, standard, wide, or fullscreen).', default: 'md', reflectsAttribute: true, visuallyEditable: true },
    { name: 'closeLabel', concept: 'content', type: 'string', description: 'Accessible label for the close button.', default: 'Close', attribute: 'close-label', translatable: true },
    { name: 'closeOnBackdrop', concept: 'config', type: 'boolean', description: 'Closes dialog when clicking outside the dialog box.', default: true, attribute: 'close-on-backdrop' },
  ],
  states: [
    { name: 'open', kind: 'functional', description: 'Dialog is open in the top layer.', controllable: true, observable: true, previewable: true, property: 'open' },
  ],
  events: [
    { name: 'lui-open', standard: false, description: 'Emitted when dialog opens.', when: 'Dialog transitions to open.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-close', standard: false, description: 'Emitted when dialog closes.', when: 'Dialog closes via button, Escape, or backdrop.', type: 'CustomEvent<{ reason: string }>', payloadSchema: { type: 'object', properties: { reason: { type: 'string' } }, required: ['reason'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
  ],
  methods: [
    { name: 'show', description: 'Opens the modal dialog.' },
    { name: 'hide', description: 'Closes the modal dialog.' },
  ],
  slots: [
    { name: '', description: 'Dialog body content.', cardinality: 'multiple' },
    { name: 'footer', description: 'Optional footer actions.', cardinality: 'optional' },
  ],
  styles: {
    hostDisplay: 'contents',
    tokens: [{ name: '--lui-surface-overlay', layer: 'semantic', description: 'Dialog panel background.' }],
    parts: [
      { name: 'dialog', description: 'The native <dialog> element.' },
      { name: 'header', description: 'Header row.' },
      { name: 'body', description: 'Scrollable body region.' },
      { name: 'footer', description: 'Footer actions region.' },
    ],
  },
  layout: { intrinsicSize: 'fixed', maxWidth: '34rem', sizingModes: ['fixed'], canGrow: false, canShrink: true, flexGridBehavior: 'Centered top-layer modal.', multiline: true, resizable: false, overflow: 'scroll' },
});
