import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.menu-item',
    name: 'MenuItem',
    description: 'Action item inside <lui-dropdown-menu> exposing role="menuitem".',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-menu-item',
    entrypoint: '@simplelambda/lambdaui/menu-item',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'config', type: 'string', description: 'Action identifier emitted on select.', default: '', reflectsAttribute: true },
    { name: 'icon', concept: 'content', type: 'string', description: 'Optional leading registered icon.', default: '', reflectsAttribute: true, visuallyEditable: true, editor: { control: 'icon' } },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Semantic intent.', default: 'neutral', allowedValues: ['neutral', 'danger'], reflectsAttribute: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables activation.', default: false, reflectsAttribute: true },
  ],
  states: [{ name: 'disabled', kind: 'functional', description: 'Item disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' }],
  events: [
    { name: 'lui-menu-select', standard: false, description: 'Bubbling selection event consumed by menu container.', when: 'User activates item.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    { name: '', description: 'Action label.', cardinality: 'multiple' },
    { name: 'end', description: 'Optional shortcut hint.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface-hover', layer: 'semantic', description: 'Hover fill.' }], parts: [{ name: 'base', description: 'The <button role="menuitem"> element.' }] },
  layout: { intrinsicSize: 'control-height', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-width menu row.', multiline: false, resizable: false, overflow: 'ellipsis' },
});
