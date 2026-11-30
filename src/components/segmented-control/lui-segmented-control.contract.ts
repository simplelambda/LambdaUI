import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { SEGMENTED_OPTIONS_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.segmented-control',
    name: 'SegmentedControl',
    description: 'Mutually exclusive segmented option bar with keyboard arrow navigation.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-segmented-control',
    entrypoint: '@simplelambda/lambdaui/segmented-control',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'options', concept: 'content', type: 'array', description: 'Array of { value, label, disabled? } options.', default: [], bindable: true, visuallyEditable: true, schema: SEGMENTED_OPTIONS_SCHEMA, editor: { control: 'array', constraints: { uniqueItemKey: 'value' } } },
    { name: 'value', concept: 'state', type: 'string', description: 'Selected option value.', default: '', reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible radiogroup name.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Control height.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables all segments.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [
    { name: 'disabled', kind: 'functional', description: 'Control disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' },
  ],
  events: [
    { name: 'lui-change', standard: false, description: 'Emitted when the user picks a new segment.', when: 'User clicks or uses arrow keys.', type: 'CustomEvent<{ value: string }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' } }, required: ['value'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-surface-subtle', layer: 'semantic', description: 'Track background.' }],
    parts: [
      { name: 'base', description: 'The radiogroup track.' },
      { name: 'indicator', description: 'Sliding active pill indicator.' },
      { name: 'segment', description: 'Individual segment button.' },
    ],
  },
  layout: { intrinsicSize: 'control-height', sizingModes: ['auto', 'fill'], canGrow: false, canShrink: true, flexGridBehavior: 'Inline-flex segmented pill bar.', multiline: false, resizable: false, overflow: 'hidden' },
  editor: {
    category: 'selection',
    icon: 'sliders',
    description: 'Mutually exclusive segmented control.',
    defaultInsertProps: {
      label: 'Time range',
      value: 'day',
      options: [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ],
    },
  },
});
