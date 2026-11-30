import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { STEP_ITEMS_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.stepper',
    name: 'Stepper',
    description: 'Accessible multi-step progress indicator supporting completed, active, pending, and error states.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-stepper',
    entrypoint: '@simplelambda/lambdaui/stepper',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'steps', concept: 'content', type: 'array', description: 'Step items ({ id, label, description?, status? }).', default: [], bindable: true, visuallyEditable: true, schema: STEP_ITEMS_SCHEMA, editor: { control: 'array', constraints: { uniqueItemKey: 'id' } } },
    { name: 'current', concept: 'state', type: 'number', description: 'Zero-based active step index.', default: 0, min: 0, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'orientation', concept: 'layout', type: 'enum', allowedValues: ['horizontal', 'vertical'], description: 'Stepper layout axis.', default: 'horizontal', reflectsAttribute: true, visuallyEditable: true },
    { name: 'clickable', concept: 'config', type: 'boolean', description: 'Allows clicking steps to request step jumps.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible navigation label.', default: 'Progress steps', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [
    { name: 'lui-step-select', standard: false, description: 'Fired when a clickable step is activated.', when: 'User clicks a step while clickable is true.', type: 'CustomEvent<{ index: number; id: string }>', payloadSchema: { type: 'object', properties: { index: { type: 'number' }, id: { type: 'string' } }, required: ['index', 'id'] }, bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Active step indicator color.' }],
    parts: [
      { name: 'base', description: 'Root navigation wrapper.' },
      { name: 'step', description: 'Individual step button.' },
    ],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-width step bar.', multiline: false, resizable: false, overflow: 'visible' },
  editor: {
    category: 'navigation',
    icon: 'check-circle',
    description: 'Multi-step progress bar.',
    defaultInsertProps: {
      current: 1,
      clickable: true,
      steps: [
        { id: 'basics', label: 'Basics', description: 'Name & region' },
        { id: 'config', label: 'Configure', description: 'Runtime options' },
        { id: 'review', label: 'Review', description: 'Confirm & launch' },
      ],
    },
  },
});
