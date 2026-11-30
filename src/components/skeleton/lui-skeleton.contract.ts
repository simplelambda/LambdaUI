import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.skeleton',
    name: 'Skeleton',
    description: 'Decorative loading placeholder matching text, rectangular, or circular shapes.',
    category: 'feedback',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-skeleton',
    entrypoint: '@simplelambda/lambdaui/skeleton',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [
    { name: 'variant', concept: 'variant', type: 'enum', description: 'Placeholder shape.', default: 'rect', allowedValues: ['text', 'rect', 'circle'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'width', concept: 'layout', type: 'length', description: 'Optional CSS width.', default: '', reflectsAttribute: true, visuallyEditable: true },
    { name: 'height', concept: 'layout', type: 'length', description: 'Optional CSS height.', default: '', reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-surface-active', layer: 'semantic', description: 'Skeleton base fill.' }],
    parts: [{ name: 'base', description: 'The placeholder box.' }],
  },
  layout: {
    intrinsicSize: 'fill-inline',
    sizingModes: ['fixed', 'fill'],
    canGrow: true,
    canShrink: true,
    flexGridBehavior: 'Fills inline width unless explicit width is provided.',
    multiline: false,
    resizable: false,
    overflow: 'hidden',
  },
});
