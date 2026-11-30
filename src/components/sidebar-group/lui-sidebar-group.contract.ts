import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.sidebar-group',
    name: 'SidebarGroup',
    description: 'Titled section grouping <lui-sidebar-item> elements inside <lui-sidebar>.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-sidebar-group',
    entrypoint: '@simplelambda/lambdaui/sidebar-group',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'heading', concept: 'content', type: 'string', description: 'Section label.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'collapsed', concept: 'state', type: 'boolean', description: 'Synced by parent <lui-sidebar>.', default: false, reflectsAttribute: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: '',
      description: '<lui-sidebar-item> elements.',
      allowedContent: '<lui-sidebar-item>, <lui-sidebar-group>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-sidebar-item', 'lui-sidebar-group'],
      cardinality: 'multiple',
    },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-text-muted', layer: 'semantic', description: 'Group heading colour.' }], parts: [{ name: 'base', description: 'Group wrapper.' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Vertical stack of sidebar items.', multiline: false, resizable: false, overflow: 'hidden' },
  editor: {
    category: 'navigation',
    icon: 'folder',
    description: 'Titled navigation group inside a Sidebar.',
    defaultInsertProps: { heading: 'Workspace' },
    defaultInsertSlots: {
      '': [
        { tagName: 'lui-sidebar-item', properties: { value: 'overview', icon: 'home' }, slots: { '': 'Overview' } },
        { tagName: 'lui-sidebar-item', properties: { value: 'members', icon: 'users' }, slots: { '': 'Members' } },
      ],
    },
    compositionConstraints: {
      allowedParents: ['lui-sidebar', 'lui-sidebar-group'],
      allowedChildren: ['lui-sidebar-item', 'lui-sidebar-group'],
    },
  },
});
