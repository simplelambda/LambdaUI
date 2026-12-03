import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.sidebar-item',
    name: 'SidebarItem',
    description: 'Interactive navigation item for <lui-sidebar> with icon, label, selected/disabled states, and compact-mode tooltip.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-sidebar-item',
    entrypoint: '@simplelambda/lambdaui/sidebar-item',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'config', type: 'string', description: 'Stable item identifier.', default: '', reflectsAttribute: true },
    { name: 'icon', concept: 'content', type: 'string', description: 'Optional registered icon name.', default: '', reflectsAttribute: true, visuallyEditable: true, editor: { control: 'icon' } },
    { name: 'selected', concept: 'state', type: 'boolean', description: 'Marks item as active (aria-current="page").', default: false, reflectsAttribute: true, bindable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables activation.', default: false, reflectsAttribute: true },
    { name: 'collapsed', concept: 'state', type: 'boolean', description: 'Compact icon-only mode (synced by parent <lui-sidebar>).', default: false, reflectsAttribute: true },
  ],
  states: [
    { name: 'selected', kind: 'functional', description: 'Item is selected.', controllable: true, observable: true, previewable: true, property: 'selected' },
    { name: 'disabled', kind: 'functional', description: 'Item is disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-sidebar-select', standard: false, description: 'Bubbling selection event consumed by <lui-sidebar>.', when: 'User clicks or activates the item.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    { name: '', description: 'Item label text.', cardinality: 'multiple' },
    { name: 'end', description: 'Optional trailing badge or count.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-accent-subtle', layer: 'semantic', description: 'Selected background.' }], parts: [{ name: 'base', description: 'The native <button> element.' }] },
  layout: { intrinsicSize: 'control-height', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-width nav button collapsing cleanly to icon-only.', multiline: false, resizable: false, overflow: 'ellipsis' },
});
