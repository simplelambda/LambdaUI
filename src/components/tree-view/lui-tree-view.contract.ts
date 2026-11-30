import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { STRING_ARRAY_SCHEMA, TREE_NODE_SCHEMA, TREE_NODES_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.tree-view',
    name: 'TreeView',
    description: 'Generic, accessible hierarchical tree control for externally supplied nested data structures.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-tree-view',
    entrypoint: '@simplelambda/lambdaui/tree-view',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'items', concept: 'content', type: 'array', description: 'Hierarchical TreeNode[] array ({ id, label, icon?, children? }).', default: [], bindable: true, visuallyEditable: true, schema: TREE_NODES_SCHEMA, editor: { control: 'tree' } },
    { name: 'selected', concept: 'state', type: 'string', description: 'Currently selected node id.', default: '', reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'expandedIds', concept: 'state', type: 'array', description: 'Array of expanded parent node ids.', default: [], bindable: true, visuallyEditable: true, schema: STRING_ARRAY_SCHEMA },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible tree landmark label.', default: 'Tree', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [
    { name: 'lui-select', standard: false, description: 'Emitted when a node is selected.', when: 'User activates a tree node.', type: 'CustomEvent<{ id: string; node: TreeNode }>', payloadSchema: { type: 'object', properties: { id: { type: 'string' }, node: TREE_NODE_SCHEMA }, required: ['id', 'node'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'selected', payloadProperty: 'id', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-toggle', standard: false, description: 'Emitted when a parent node expands or collapses.', when: 'User toggles a branch node.', type: 'CustomEvent<{ id: string; expanded: boolean }>', payloadSchema: { type: 'object', properties: { id: { type: 'string' }, expanded: { type: 'boolean' } }, required: ['id', 'expanded'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-accent-subtle', layer: 'semantic', description: 'Selected tree item background.' }],
    parts: [
      { name: 'base', description: 'Root tree container.' },
      { name: 'item', description: 'Tree node button.' },
    ],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Vertical hierarchical tree.', multiline: true, resizable: false, overflow: 'scroll' },
  editor: {
    category: 'navigation',
    icon: 'folder',
    description: 'Hierarchical tree view for nested items.',
    defaultInsertProps: {
      label: 'Project explorer',
      expandedIds: ['src'],
      selected: 'app',
      items: [
        {
          id: 'src',
          label: 'src',
          icon: 'folder',
          children: [
            { id: 'app', label: 'app.ts', icon: 'file' },
            { id: 'theme', label: 'theme.css', icon: 'file' },
          ],
        },
        { id: 'readme', label: 'README.md', icon: 'file' },
      ],
    },
  },
});
