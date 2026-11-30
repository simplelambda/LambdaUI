import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.collapsible',
    name: 'Collapsible',
    description: 'Progressive disclosure container built on native <details> and <summary>.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-collapsible',
    entrypoint: '@simplelambda/lambdaui/collapsible',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Whether the disclosure content is expanded.', default: false, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'heading', concept: 'content', type: 'string', description: 'Summary trigger text.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [
    { name: 'open', kind: 'functional', description: 'Disclosure is open.', controllable: true, observable: true, previewable: true, property: 'open' },
  ],
  events: [
    { name: 'lui-toggle', standard: false, description: 'Fired when expanded/collapsed.', when: 'User toggles summary.', type: 'CustomEvent<{ open: boolean }>', payloadSchema: { type: 'object', properties: { open: { type: 'boolean' } }, required: ['open'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'open', userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [
    { name: 'summary', description: 'Optional custom summary content.', cardinality: 'optional' },
    { name: '', description: 'Expandable body content.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-border', layer: 'semantic', description: 'Container border.' }],
    parts: [{ name: 'details', description: 'The native <details> element.' }, { name: 'summary', description: 'The native <summary> trigger.' }],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Block disclosure panel.', multiline: true, resizable: false, overflow: 'hidden' },
});
