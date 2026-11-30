import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.dropdown-menu',
    name: 'DropdownMenu',
    description: 'Action menu anchored to a trigger button with keyboard arrow navigation, Escape dismissal, and lui-select event.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-dropdown-menu',
    entrypoint: '@simplelambda/lambdaui/dropdown-menu',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'open', concept: 'state', type: 'boolean', description: 'Whether the menu is open.', default: false, reflectsAttribute: true, bindable: true },
    { name: 'placement', concept: 'layout', type: 'enum', description: 'Preferred floating placement.', default: 'bottom-start', allowedValues: ['bottom-start', 'bottom-end', 'top-start', 'top-end'], reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible menu name.', default: 'Menu', reflectsAttribute: true, translatable: true },
  ],
  states: [{ name: 'open', kind: 'functional', description: 'Menu is open.', controllable: true, observable: true, previewable: true, property: 'open' }],
  events: [
    { name: 'lui-select', standard: false, description: 'Emitted when the user chooses a menu item.', when: 'User clicks or presses Enter on a <lui-menu-item>.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    {
      name: 'trigger',
      description: 'Button opening the menu.',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      cardinality: 'single',
      maxItems: 1,
    },
    {
      name: '',
      description: '<lui-menu-item> and <lui-divider> elements.',
      allowedContent: '<lui-menu-item>, <lui-divider>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-menu-item', 'lui-divider'],
      cardinality: 'multiple',
    },
  ],
  styles: { hostDisplay: 'inline-flex', tokens: [{ name: '--lui-surface-overlay', layer: 'semantic', description: 'Menu surface.' }], parts: [{ name: 'menu', description: 'The role="menu" floating container.' }] },
  composition: { components: ['lui-menu-item'] },
  layout: { intrinsicSize: 'content', sizingModes: ['auto'], canGrow: false, canShrink: false, flexGridBehavior: 'Inline-flex trigger with top-layer menu.', multiline: false, resizable: false, overflow: 'visible' },
  editor: {
    category: 'overlays',
    icon: 'menu',
    description: 'Action menu anchored to a trigger button.',
    defaultInsertProps: { label: 'Actions' },
    defaultInsertSlots: {
      trigger: [{ tagName: 'lui-button', properties: { variant: 'outline', size: 'md' }, slots: { '': 'Actions' } }],
      '': [
        { tagName: 'lui-menu-item', properties: { value: 'edit', icon: 'edit' }, slots: { '': 'Edit' } },
        { tagName: 'lui-menu-item', properties: { value: 'delete', icon: 'trash' }, slots: { '': 'Delete' } },
      ],
    },
  },
});
