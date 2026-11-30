import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.progress-bar',
    name: 'ProgressBar',
    description: 'Linear determinate or indeterminate progress indicator.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-progress-bar',
    entrypoint: '@simplelambda/lambdaui/progress-bar',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'value', concept: 'content', type: 'number', description: 'Current progress value between 0 and max.', default: 0, min: 0, bindable: true, visuallyEditable: true },
    { name: 'max', concept: 'config', type: 'number', description: 'Maximum value.', default: 100, min: 1, reflectsAttribute: true, visuallyEditable: true },
    { name: 'indeterminate', concept: 'state', type: 'boolean', description: 'Displays an indeterminate animated bar.', default: false, reflectsAttribute: true, visuallyEditable: true },
    { name: 'tone', concept: 'tone', type: 'enum', description: 'Semantic bar colour.', default: 'accent', allowedValues: ['accent', 'success', 'warning', 'danger', 'info'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Track thickness.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible name for the progressbar.', default: 'Progress', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [
    { name: 'indeterminate', kind: 'functional', description: 'Progress duration is unknown.', controllable: true, observable: true, previewable: true, property: 'indeterminate' },
  ],
  events: [],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-accent', layer: 'semantic', description: 'Default indicator colour.' }],
    parts: [
      { name: 'track', description: 'Background track.' },
      { name: 'indicator', description: 'Filled progress bar.' },
    ],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['fill', 'fixed'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Fills inline width.',
    multiline: false,
    resizable: false,
    overflow: 'hidden',
  },
});
