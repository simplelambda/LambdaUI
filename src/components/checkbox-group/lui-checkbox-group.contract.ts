import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.checkbox-group',
    name: 'CheckboxGroup',
    description: 'Accessible semantic group container for multiple <lui-checkbox> controls.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-checkbox-group',
    entrypoint: '@simplelambda/lambdaui/checkbox-group',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible group label.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'orientation', concept: 'layout', type: 'enum', description: 'Layout direction.', default: 'vertical', allowedValues: ['vertical', 'horizontal'], reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: '',
      description: '<lui-checkbox> elements.',
      allowedContent: '<lui-checkbox>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-checkbox'],
      cardinality: 'multiple',
    },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-space-2', layer: 'global', description: 'Gap between checkboxes.' }],
    parts: [{ name: 'base', description: 'The role="group" container.' }],
  },
  layout: {
    intrinsicSize: 'content',
    sizingModes: ['auto', 'fill'],
    canGrow: false,
    canShrink: true,
    flexGridBehavior: 'Flex column or row.',
    multiline: true,
    resizable: false,
    overflow: 'visible',
  },
  editor: {
    category: 'selection',
    icon: 'check-square',
    description: 'Accessible group container for Checkbox controls.',
    defaultInsertProps: { label: 'Notifications', orientation: 'vertical' },
    defaultInsertSlots: {
      '': [
        { tagName: 'lui-checkbox', properties: { value: 'email', checked: true }, slots: { '': 'Email updates' } },
        { tagName: 'lui-checkbox', properties: { value: 'sms' }, slots: { '': 'SMS alerts' } },
      ],
    },
    compositionConstraints: { allowedChildren: ['lui-checkbox'] },
  },
});
