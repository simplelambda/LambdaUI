import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { BREADCRUMB_ITEM_SCHEMA, BREADCRUMBS_ITEMS_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.breadcrumbs',
    name: 'Breadcrumbs',
    description: 'Accessible hierarchical trail displaying path segments without coupling to any router.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-breadcrumbs',
    entrypoint: '@simplelambda/lambdaui/breadcrumbs',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'items', concept: 'content', type: 'array', description: 'Ordered array of { label, href? } items.', default: [], bindable: true, visuallyEditable: true, schema: BREADCRUMBS_ITEMS_SCHEMA },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible nav landmark label.', default: 'Breadcrumb', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [
    { name: 'lui-navigate', standard: false, description: 'Fired when a non-current breadcrumb item is clicked.', when: 'User clicks an ancestor crumb.', type: 'CustomEvent<{ item: BreadcrumbItem; index: number }>', payloadSchema: { type: 'object', properties: { item: BREADCRUMB_ITEM_SCHEMA, index: { type: 'number' } }, required: ['item', 'index'] }, bubbles: true, composed: true, cancelable: true, userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-text-muted', layer: 'semantic', description: 'Separator colour.' }], parts: [{ name: 'nav', description: 'The <nav> landmark.' }] },
  layout: { intrinsicSize: 'content', sizingModes: ['auto', 'fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Wrapping inline list.', multiline: true, resizable: false, overflow: 'wrap' },
  editor: {
    category: 'navigation',
    icon: 'chevron-right',
    description: 'Hierarchical navigation trail.',
    defaultInsertProps: {
      items: [
        { label: 'Home', href: '#home' },
        { label: 'Services', href: '#services' },
        { label: 'Gateway' },
      ],
    },
  },
});
