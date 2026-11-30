import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.search-input',
    name: 'SearchInput',
    description: 'Search input composing <lui-input> with a search icon, clear action, and Enter-triggered lui-search event.',
    category: 'inputs',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-search-input',
    entrypoint: '@simplelambda/lambdaui/search-input',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'string', description: 'Current query.', default: '', bindable: true },
    { name: 'placeholder', concept: 'content', type: 'string', description: 'Placeholder text.', default: 'Search…', reflectsAttribute: true, translatable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible label.', default: 'Search', reflectsAttribute: true, translatable: true },
    { name: 'clearLabel', concept: 'content', type: 'string', description: 'Clear button accessible label.', default: 'Clear', attribute: 'clear-label', translatable: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Control height.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables search input.', default: false, reflectsAttribute: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Search input disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-input', standard: false, description: 'Fired as user types.', when: 'Input value changes.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-search', standard: false, description: 'Fired when user submits search with Enter.', when: 'User presses Enter.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Background.' }], parts: [] },
  composition: { components: ['lui-input', 'lui-icon'], exportedParts: [{ from: 'lui-input', part: 'base', as: 'input-base' }, { from: 'lui-input', part: 'input', as: 'input' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['auto', 'fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Fills inline width.', multiline: false, resizable: false, overflow: 'scroll' },
});
