import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.form-field',
    name: 'FormField',
    description: 'Composite field wrapper pairing a label, control slot, helper description, and inline error message.',
    category: 'forms',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-form-field',
    entrypoint: '@simplelambda/lambdaui/form-field',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'label', concept: 'content', type: 'string', description: 'Visible field label.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'description', concept: 'content', type: 'string', description: 'Optional helper text.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'error', concept: 'content', type: 'string', description: 'Optional validation error text announced via aria-live.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'for', concept: 'config', type: 'string', description: 'Optional ID of the slotted form control.', default: '', reflectsAttribute: true },
    { name: 'required', concept: 'state', type: 'boolean', description: 'Displays required marker on the label.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: '',
      description: 'The form control (e.g. <lui-input>, <lui-select>).',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      cardinality: 'single',
      maxItems: 1,
    },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-space-1-5', layer: 'global', description: 'Vertical gap between label, control, and messages.' }],
    parts: [
      { name: 'base', description: 'Field stack container.' },
      { name: 'description', description: 'Helper description text.' },
      { name: 'error', description: 'Error message container.' },
    ],
  },
  composition: { components: ['lui-label', 'lui-text'], replaceableRegions: [''] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Vertical form field stack.', multiline: true, resizable: false, overflow: 'visible' },
  editor: {
    category: 'forms',
    icon: 'layers',
    description: 'Form field wrapper pairing label, control, description, and error.',
    defaultInsertProps: { label: 'Email address', description: 'We will never share your email.' },
    defaultInsertSlots: {
      '': [{ tagName: 'lui-input', properties: { placeholder: 'name@example.com', size: 'md' } }],
    },
  },
});
