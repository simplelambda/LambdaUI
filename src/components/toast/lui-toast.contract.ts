import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.toast',
    name: 'Toast',
    description: 'Accessible transient notification surface with semantic tone and dismiss button.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-toast',
    entrypoint: '@simplelambda/lambdaui/toast',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Whether the toast is visible.', default: false, reflectsAttribute: true, bindable: true },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Semantic intent.', default: 'info', allowedValues: ['info', 'success', 'warning', 'danger'], reflectsAttribute: true },
    { name: 'heading', concept: 'content', type: 'string', description: 'Optional toast title.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'dismissLabel', concept: 'content', type: 'string', description: 'Accessible dismiss label.', default: 'Dismiss', attribute: 'dismiss-label', translatable: true },
  ],
  states: [{ name: 'open', kind: 'functional', description: 'Toast visible.', controllable: true, observable: true, previewable: true, property: 'open' }],
  events: [
    { name: 'lui-dismiss', standard: false, description: 'Fired when dismissed.', when: 'User clicks dismiss.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [{ name: '', description: 'Notification message.', cardinality: 'multiple' }],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface-overlay', layer: 'semantic', description: 'Toast background.' }], parts: [{ name: 'base', description: 'Toast surface.' }] },
  layout: { intrinsicSize: 'content', maxWidth: '26rem', sizingModes: ['auto', 'fixed'], canGrow: false, canShrink: true, flexGridBehavior: 'Elevated notification card.', multiline: true, resizable: false, overflow: 'hidden' },
});
