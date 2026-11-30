import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.confirm-dialog',
    name: 'ConfirmDialog',
    description: 'Composite confirmation modal built on <lui-dialog> and <lui-button> with externally configurable copy.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-confirm-dialog',
    entrypoint: '@simplelambda/lambdaui/confirm-dialog',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Controls modal visibility.', default: false, reflectsAttribute: true, bindable: true },
    { name: 'heading', concept: 'content', type: 'string', description: 'Confirmation title.', default: 'Confirm action', reflectsAttribute: true, translatable: true },
    { name: 'message', concept: 'content', type: 'string', description: 'Explanation text.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'confirmLabel', concept: 'content', type: 'string', description: 'Primary confirm button label.', default: 'Confirm', attribute: 'confirm-label', translatable: true },
    { name: 'cancelLabel', concept: 'content', type: 'string', description: 'Secondary cancel button label.', default: 'Cancel', attribute: 'cancel-label', translatable: true },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Confirm button semantic tone.', default: 'primary', allowedValues: ['primary', 'danger', 'warning'], reflectsAttribute: true },
  ],
  states: [{ name: 'open', kind: 'functional', description: 'Dialog open.', controllable: true, observable: true, previewable: true, property: 'open' }],
  events: [
    { name: 'lui-confirm', standard: false, description: 'Fired when user confirms.', when: 'User clicks confirm button.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-cancel', standard: false, description: 'Fired when user cancels or dismisses.', when: 'User clicks cancel, backdrop, or Escape.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [{ name: '', description: 'Optional extra body content.', cardinality: 'optional' }],
  styles: { hostDisplay: 'contents', tokens: [], parts: [] },
  composition: { components: ['lui-dialog', 'lui-button', 'lui-text'] },
  layout: { intrinsicSize: 'fixed', sizingModes: ['fixed'], canGrow: false, canShrink: true, flexGridBehavior: 'Centered top-layer confirmation modal.', multiline: true, resizable: false, overflow: 'visible' },
});
