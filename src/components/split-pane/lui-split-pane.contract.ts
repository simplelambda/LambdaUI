import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.split-pane',
    name: 'SplitPane',
    description: 'Two-region split layout with optional pointer and keyboard resizable divider respecting min/max bounds and RTL.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-split-pane',
    entrypoint: '@simplelambda/lambdaui/split-pane',
    kind: 'layout',
    stability: 'beta',
  },
  properties: [
    { name: 'orientation', concept: 'layout', type: 'enum', description: 'Split axis.', default: 'horizontal', allowedValues: ['horizontal', 'vertical'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'ratio', concept: 'state', type: 'number', description: 'Start pane percentage (0–100).', default: 50, min: 5, max: 95, bindable: true, visuallyEditable: true },
    { name: 'min', concept: 'config', type: 'number', description: 'Minimum start pane percentage.', default: 15, min: 5, max: 90 },
    { name: 'max', concept: 'config', type: 'number', description: 'Maximum start pane percentage.', default: 85, min: 10, max: 95 },
    { name: 'resizable', concept: 'config', type: 'boolean', description: 'Allows dragging or arrow-key resizing of the divider.', default: true, reflectsAttribute: true, visuallyEditable: true },
    { name: 'dividerLabel', concept: 'content', type: 'string', description: 'Accessible name for the resize separator.', default: 'Resize panes', attribute: 'divider-label', translatable: true },
  ],
  states: [],
  events: [
    { name: 'lui-resize', standard: false, description: 'Emitted when the user resizes the split ratio.', when: 'User drags divider or presses arrow keys.', type: 'CustomEvent<{ ratio: number }>', payloadSchema: { type: 'object', properties: { ratio: { type: 'number' } }, required: ['ratio'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'ratio', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    { name: 'start', description: 'First pane content.', cardinality: 'multiple' },
    { name: 'end', description: 'Second pane content.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-border', layer: 'semantic', description: 'Divider handle colour.' }],
    parts: [
      { name: 'start', description: 'Start pane wrapper.' },
      { name: 'divider', description: 'The role="separator" resize handle.' },
      { name: 'end', description: 'End pane wrapper.' },
    ],
  },
  composition: { replaceableRegions: ['start', 'end'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Two-pane flex layout with draggable separator.', multiline: false, resizable: true, overflow: 'hidden' },
});
