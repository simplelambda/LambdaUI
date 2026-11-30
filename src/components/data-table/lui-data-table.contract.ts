import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import {
  DATA_TABLE_ACTIONS_SCHEMA,
  DATA_TABLE_COLUMNS_SCHEMA,
  DATA_TABLE_ROWS_SCHEMA,
  STRING_ARRAY_SCHEMA,
} from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.data-table',
    name: 'DataTable',
    description: 'Data-driven semantic table supporting sorting, multi-row selection, generic row actions, custom cell renderers, and loading/empty/error states.',
    category: 'data',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-data-table',
    entrypoint: '@simplelambda/lambdaui/data-table',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'columns', concept: 'content', type: 'array', description: 'Column definitions ({ key, label, sortable?, align?, width?, render? }).', default: [], bindable: true, visuallyEditable: true, schema: DATA_TABLE_COLUMNS_SCHEMA, editor: { control: 'array', constraints: { uniqueItemKey: 'key' } } },
    { name: 'rows', concept: 'content', type: 'array', description: 'Array of consumer-defined row data objects.', default: [], bindable: true, visuallyEditable: true, schema: DATA_TABLE_ROWS_SCHEMA },
    { name: 'rowKey', concept: 'config', type: 'string', description: 'Property name used as stable row identifier.', default: 'id', attribute: 'row-key' },
    { name: 'selectable', concept: 'config', type: 'boolean', description: 'Enables multi-row checkbox selection.', default: false, reflectsAttribute: true },
    { name: 'selectedKeys', concept: 'state', type: 'array', description: 'Selected row keys.', default: [], bindable: true, visuallyEditable: true, schema: STRING_ARRAY_SCHEMA },
    { name: 'sortKey', concept: 'state', type: 'string', description: 'Active sorted column key.', default: '', attribute: 'sort-key', reflectsAttribute: true },
    { name: 'sortDirection', concept: 'state', type: 'enum', description: 'Active sort direction.', default: 'asc', allowedValues: ['asc', 'desc'], attribute: 'sort-direction', reflectsAttribute: true },
    { name: 'actions', concept: 'config', type: 'array', description: 'Generic row actions ({ id, label, icon?, tone? }).', default: [], visuallyEditable: true, schema: DATA_TABLE_ACTIONS_SCHEMA, editor: { control: 'array', constraints: { uniqueItemKey: 'id' } } },
    { name: 'loading', concept: 'state', type: 'boolean', description: 'Displays loading state.', default: false, reflectsAttribute: true },
    { name: 'stickyHeader', concept: 'layout', type: 'boolean', description: 'Pins the table header when vertically scrolled.', default: false, attribute: 'sticky-header', reflectsAttribute: true, visuallyEditable: true },
    { name: 'error', concept: 'content', type: 'string', description: 'Error message when data failed to load.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'caption', concept: 'content', type: 'string', description: 'Accessible table caption.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'emptyMessage', concept: 'content', type: 'string', description: 'Message shown when rows is empty.', default: 'No records found', attribute: 'empty-message', translatable: true },
    { name: 'loadingMessage', concept: 'content', type: 'string', description: 'Message shown while loading.', default: 'Loading data…', attribute: 'loading-message', translatable: true },
    { name: 'actionsLabel', concept: 'content', type: 'string', description: 'Column header for generic row actions.', default: 'Actions', attribute: 'actions-label', translatable: true },
  ],
  states: [
    { name: 'loading', kind: 'functional', description: 'Table is loading.', controllable: true, observable: true, previewable: true, property: 'loading' },
  ],
  events: [
    { name: 'lui-sort-change', standard: false, description: 'Fired when user clicks a sortable column header.', when: 'User toggles column sort.', type: 'CustomEvent<{ key: string; direction: "asc" | "desc" }>', payloadSchema: { type: 'object', properties: { key: { type: 'string' }, direction: { type: 'string', enum: ['asc', 'desc'] } }, required: ['key', 'direction'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-selection-change', standard: false, description: 'Fired when selected row keys change.', when: 'User toggles row or select-all checkbox.', type: 'CustomEvent<{ selectedKeys: string[] }>', payloadSchema: { type: 'object', properties: { selectedKeys: { type: 'array', items: { type: 'string' } } }, required: ['selectedKeys'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'selectedKeys', userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
    { name: 'lui-row-action', standard: false, description: 'Fired when user triggers a generic row action.', when: 'User clicks a row action button.', type: 'CustomEvent<{ actionId: string; key: string; row: Record<string, unknown> }>', payloadSchema: { type: 'object', properties: { actionId: { type: 'string' }, key: { type: 'string' }, row: { type: 'object' } }, required: ['actionId', 'key', 'row'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Table surface.' }, { name: '--lui-border', layer: 'semantic', description: 'Cell border.' }],
    parts: [{ name: 'wrapper', description: 'Scrollable table wrapper.' }, { name: 'table', description: 'The native <table> element.' }],
  },
  composition: { components: ['lui-checkbox', 'lui-icon-button', 'lui-spinner', 'lui-alert'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Horizontally scrollable bordered table.', multiline: false, resizable: false, overflow: 'scroll' },
  editor: {
    category: 'data',
    icon: 'layers',
    description: 'Sortable, selectable data table with generic row actions.',
    defaultInsertProps: {
      caption: 'Services',
      selectable: true,
      columns: [
        { key: 'name', label: 'Service', sortable: true },
        { key: 'region', label: 'Region', sortable: true },
        { key: 'status', label: 'Status' },
      ],
      rows: [
        { id: '1', name: 'Auth Gateway', region: 'EU-West', status: 'Active' },
        { id: '2', name: 'Search Indexer', region: 'US-East', status: 'Degraded' },
      ],
      actions: [{ id: 'inspect', label: 'Inspect', icon: 'eye' }],
    },
  },
});
