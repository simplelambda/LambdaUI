import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.settings-section',
    name: 'SettingsSection',
    description: 'Structured settings group container with heading, description, and bordered slot for <lui-settings-item> rows.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-settings-section',
    entrypoint: '@simplelambda/lambdaui/settings-section',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'heading', concept: 'content', type: 'string', description: 'Section heading.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'description', concept: 'content', type: 'string', description: 'Supporting section description.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: '',
      description: 'One or more <lui-settings-item> rows.',
      allowedContent: '<lui-settings-item>, <lui-divider>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-settings-item', 'lui-divider'],
      cardinality: 'multiple',
    },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Settings card surface.' }],
    parts: [
      { name: 'base', description: 'Outer section element.' },
      { name: 'header', description: 'Heading and description header.' },
      { name: 'items', description: 'Bordered rows container.' },
    ],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-width settings group.', multiline: true, resizable: false, overflow: 'visible' },
  editor: {
    category: 'layout',
    icon: 'settings',
    description: 'Structured settings section containing SettingsItem rows.',
    defaultInsertProps: { heading: 'General', description: 'Workspace preferences.' },
    defaultInsertSlots: {
      '': [
        {
          tagName: 'lui-settings-item',
          properties: { label: 'Automatic updates', description: 'Keep components up to date.' },
          slots: { '': [{ tagName: 'lui-switch', properties: { checked: true } }] },
        },
      ],
    },
    compositionConstraints: { allowedChildren: ['lui-settings-item', 'lui-divider'] },
  },
});
