import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.settings-item',
    name: 'SettingsItem',
    description: 'Reusable settings row with optional icon, label, description, and an arbitrary control slot (Switch, Select, Input, CycleButton, etc.).',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-settings-item',
    entrypoint: '@simplelambda/lambdaui/settings-item',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'icon', concept: 'appearance', type: 'string', description: 'Optional registered icon name.', default: '', reflectsAttribute: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Primary setting label.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'description', concept: 'content', type: 'string', description: 'Secondary helper text.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    { name: '', description: 'Arbitrary interactive control placed at the trailing end of the row.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-text-primary', layer: 'semantic', description: 'Setting label color.' }],
    parts: [
      { name: 'base', description: 'Flex row wrapper.' },
      { name: 'label', description: 'Label text.' },
      { name: 'description', description: 'Helper description text.' },
      { name: 'control', description: 'Trailing control container.' },
    ],
  },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Responsive settings row.', multiline: true, resizable: false, overflow: 'visible' },
});
