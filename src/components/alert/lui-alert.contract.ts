import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.alert',
    name: 'Alert',
    description: 'Semantic status banner with tone icon, optional heading, body, and dismiss button.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-alert',
    entrypoint: '@simplelambda/lambdaui/alert',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Semantic intent.', default: 'info', allowedValues: ['info', 'success', 'warning', 'danger'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'heading', concept: 'content', type: 'string', description: 'Optional alert title.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'dismissible', concept: 'config', type: 'boolean', description: 'Shows a dismiss button that emits lui-dismiss.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'dismissLabel', concept: 'content', type: 'string', description: 'Accessible label for the dismiss button.', default: 'Dismiss', attribute: 'dismiss-label', translatable: true },
  ],
  states: [],
  events: [
    { name: 'lui-dismiss', standard: false, description: 'Emitted when the user activates the dismiss button.', when: 'User clicks dismiss.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [{ name: '', description: 'Alert message content.', cardinality: 'multiple' }],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-info-subtle', layer: 'semantic', description: 'Info alert background.' }],
    parts: [{ name: 'base', description: 'Alert container.' }],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-width banner.', multiline: true, resizable: false, overflow: 'wrap' },
});
