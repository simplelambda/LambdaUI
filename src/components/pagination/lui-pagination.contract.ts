import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.pagination',
    name: 'Pagination',
    description: 'Accessible pagination bar emitting lui-change with the requested 1-based page number.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-pagination',
    entrypoint: '@simplelambda/lambdaui/pagination',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'page', concept: 'state', type: 'number', description: 'Current 1-based page number.', default: 1, min: 1, reflectsAttribute: true, bindable: true },
    { name: 'totalPages', concept: 'config', type: 'number', description: 'Total number of pages.', default: 1, min: 1, attribute: 'total-pages', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible nav landmark label.', default: 'Pagination', reflectsAttribute: true, translatable: true },
    { name: 'prevLabel', concept: 'content', type: 'string', description: 'Previous page button label.', default: 'Previous page', attribute: 'prev-label', translatable: true },
    { name: 'nextLabel', concept: 'content', type: 'string', description: 'Next page button label.', default: 'Next page', attribute: 'next-label', translatable: true },
  ],
  states: [],
  events: [
    { name: 'lui-change', standard: false, description: 'Fired when user navigates to another page.', when: 'User clicks previous, next, or a page number.', type: 'CustomEvent<{ page: number }>', payloadSchema: { type: 'object', properties: { page: { type: 'number' } }, required: ['page'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'page', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: { hostDisplay: 'inline-flex', tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Active page fill.' }], parts: [{ name: 'nav', description: 'The <nav> container.' }] },
  layout: { intrinsicSize: 'content', sizingModes: ['auto'], canGrow: false, canShrink: true, flexGridBehavior: 'Inline-flex row with tabular numerals.', multiline: false, resizable: false, overflow: 'hidden' },
});
