import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.progress-ring',
    name: 'ProgressRing',
    description: 'Circular SVG progress indicator with smooth value transitions and optional percentage readout.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-progress-ring',
    entrypoint: '@simplelambda/lambdaui/progress-ring',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'state', type: 'number', description: 'Current progress value.', default: 0, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'max', concept: 'config', type: 'number', description: 'Maximum value.', default: 100, reflectsAttribute: true },
    { name: 'size', concept: 'appearance', type: 'number', description: 'Diameter in pixels.', default: 48, reflectsAttribute: true, visuallyEditable: true },
    { name: 'tone', concept: 'appearance', type: 'enum', allowedValues: ['primary', 'success', 'warning', 'danger'], description: 'Semantic stroke tone.', default: 'primary', reflectsAttribute: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible progressbar label.', default: 'Progress', reflectsAttribute: true, translatable: true },
    { name: 'showValue', concept: 'appearance', type: 'boolean', description: 'Displays centered percentage label.', default: false, attribute: 'show-value', reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [],
  styles: {
    hostDisplay: 'inline-flex',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Default progress ring color.' }],
    parts: [{ name: 'base', description: 'Progressbar wrapper.' }],
  },
  layout: { intrinsicSize: 'fixed', sizingModes: ['fixed'], canGrow: false, canShrink: false, flexGridBehavior: 'Inline square ring.', multiline: false, resizable: false, overflow: 'visible' },
});
