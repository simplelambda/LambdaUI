import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.tooltip',
    name: 'Tooltip',
    description: 'Non-interactive floating hint revealed on hover or keyboard focus using OverlayController.',
    category: 'overlays',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-tooltip',
    entrypoint: '@simplelambda/lambdaui/tooltip',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'text', concept: 'content', type: 'string', description: 'Tooltip text content.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'placement', concept: 'layout', type: 'enum', description: 'Preferred floating placement.', default: 'top', allowedValues: ['top', 'bottom', 'left', 'right'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Suppresses showing the tooltip.', default: false, reflectsAttribute: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: '',
      description: 'Trigger element.',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      cardinality: 'single',
      maxItems: 1,
    },
  ],
  styles: { hostDisplay: 'inline-flex', tokens: [{ name: '--lui-text-primary', layer: 'semantic', description: 'Tooltip background in inverted surface.' }], parts: [{ name: 'tooltip', description: 'The role="tooltip" floating box.' }] },
  layout: { intrinsicSize: 'content', sizingModes: ['auto'], canGrow: false, canShrink: false, flexGridBehavior: 'Inline-flex wrapper around trigger.', multiline: false, resizable: false, overflow: 'visible' },
  editor: {
    category: 'overlays',
    icon: 'info',
    description: 'Floating hint anchored to a trigger element.',
    defaultInsertProps: { text: 'Helpful hint', placement: 'top' },
    defaultInsertSlots: {
      '': [{ tagName: 'lui-button', properties: { variant: 'outline', size: 'md' }, slots: { '': 'Hover me' } }],
    },
  },
});
