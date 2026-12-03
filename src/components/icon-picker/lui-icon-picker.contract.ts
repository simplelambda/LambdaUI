import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { ICON_CATALOG_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.icon-picker',
    name: 'IconPicker',
    description: 'Searchable and paginated icon selection with keyboard navigation and optional catalog previews.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-icon-picker',
    entrypoint: '@simplelambda/lambdaui/icon-picker',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'state', type: 'string', description: 'Selected registry identifier. An empty value clears the selection.', default: '', reflectsAttribute: true, visuallyEditable: true, bindable: true, editor: { control: 'icon' } },
    { name: 'catalog', concept: 'config', type: 'array', description: 'Entries with unique registry identifiers. Empty uses the registered icons.', default: [], schema: ICON_CATALOG_SCHEMA, visuallyEditable: true, editor: { control: 'json', constraints: { uniqueItemKey: 'id' } } },
    { name: 'categoryLabels', concept: 'content', type: 'object', description: 'Display labels keyed by category identifier.', attribute: 'category-labels', default: {}, schema: { type: 'object', additionalProperties: { type: 'string' } }, translatable: true, visuallyEditable: true },
    { name: 'searchLabel', concept: 'content', type: 'string', attribute: 'search-label', description: 'Label for the search field.', default: 'Search icons', translatable: true, visuallyEditable: true },
    { name: 'categoryLabel', concept: 'content', type: 'string', attribute: 'category-label', description: 'Label for the category field.', default: 'Category', translatable: true, visuallyEditable: true },
    { name: 'allCategoriesLabel', concept: 'content', type: 'string', attribute: 'all-categories-label', description: 'Label for the unfiltered category option.', default: 'All categories', translatable: true, visuallyEditable: true },
    { name: 'resultsLabel', concept: 'content', type: 'string', attribute: 'results-label', description: 'Accessible name for the result list.', default: 'Icon results', translatable: true, visuallyEditable: true },
    { name: 'emptyLabel', concept: 'content', type: 'string', attribute: 'empty-label', description: 'Message when there are no results.', default: 'No icons found', translatable: true, visuallyEditable: true },
    { name: 'noSelectionLabel', concept: 'content', type: 'string', attribute: 'no-selection-label', description: 'Message when no icon is selected.', default: 'No icon selected', translatable: true, visuallyEditable: true },
    { name: 'clearLabel', concept: 'content', type: 'string', attribute: 'clear-label', description: 'Label for clearing the selection.', default: 'Clear selection', translatable: true, visuallyEditable: true },
    { name: 'previousLabel', concept: 'content', type: 'string', attribute: 'previous-label', description: 'Label for the previous page action.', default: 'Previous', translatable: true, visuallyEditable: true },
    { name: 'nextLabel', concept: 'content', type: 'string', attribute: 'next-label', description: 'Label for the next page action.', default: 'Next', translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [
    { name: 'lui-change', standard: false, description: 'Reports the selected identifier or an empty string after clearing.', when: 'User selects a different icon or clears the current selection.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-preview-request', standard: false, description: 'Requests unregistered previews for the current page and selection. Consumers may register them locally.', when: 'The visible catalog identifiers change.', type: 'CustomEvent<{ names: string[] }>', payloadSchema: { type: 'object', properties: { names: { type: 'array', items: { type: 'string' } } }, required: ['names'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: false, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-surface', layer: 'semantic', description: 'Picker background.' },
      { name: '--lui-control-height-md', layer: 'global', description: 'Minimum control height.' },
    ],
    parts: [
      { name: 'base', description: 'Picker surface.' },
      { name: 'selection', description: 'Current selection and clear action.' },
      { name: 'filters', description: 'Search and category controls.' },
      { name: 'results', description: 'Visible page of icon choices.' },
      { name: 'option', description: 'Each icon choice.' },
      { name: 'pagination', description: 'Results count and paging controls.' },
    ],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['auto', 'fill'],
    canGrow: true, canShrink: true,
    flexGridBehavior: 'Wrapping filter row and responsive paginated result grid.',
    multiline: true, resizable: false, overflow: 'visible',
  },
  editor: {
    category: 'selection',
    icon: 'search',
    description: 'Select a registered or catalog icon.',
    defaultInsertProps: {},
  },
});
