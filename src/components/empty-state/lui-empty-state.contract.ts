import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.empty-state',
    name: 'EmptyState',
    description: 'Composite empty/zero-data placeholder combining icon, heading, description, and action slot.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-empty-state',
    entrypoint: '@simplelambda/lambdaui/empty-state',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'icon', concept: 'content', type: 'string', description: 'Optional registered icon name.', default: 'folder', reflectsAttribute: true, visuallyEditable: true, editor: { control: 'icon' } },
    { name: 'heading', concept: 'content', type: 'string', description: 'Primary empty-state title.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'description', concept: 'content', type: 'string', description: 'Supporting guidance text.', default: '', reflectsAttribute: true, translatable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: '', description: 'Optional custom body.', cardinality: 'optional' },
    { name: 'actions', description: 'Primary/secondary call-to-action buttons.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface-subtle', layer: 'semantic', description: 'Icon badge fill.' }], parts: [{ name: 'base', description: 'Centered empty-state container.' }] },
  composition: { components: ['lui-icon', 'lui-heading', 'lui-text'], replaceableRegions: ['', 'actions'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Centered vertical stack.', multiline: true, resizable: false, overflow: 'visible' },
});
