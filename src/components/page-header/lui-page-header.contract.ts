import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.page-header',
    name: 'PageHeader',
    description: 'Composite view header combining optional breadcrumbs, title, description, and action buttons.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-page-header',
    entrypoint: '@simplelambda/lambdaui/page-header',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'heading', concept: 'content', type: 'string', description: 'Primary page title.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'description', concept: 'content', type: 'string', description: 'Optional page subtitle.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
  ],
  states: [],
  events: [],
  slots: [
    {
      name: 'breadcrumbs',
      description: 'Optional breadcrumbs above the heading.',
      allowedContent: '<lui-breadcrumbs>',
      allowedContentTypes: ['element'],
      allowsText: false,
      allowsElements: true,
      allowedElements: ['lui-breadcrumbs'],
      cardinality: 'optional',
      maxItems: 1,
    },
    { name: 'actions', description: 'Trailing primary/secondary actions.', cardinality: 'optional' },
  ],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-border', layer: 'semantic', description: 'Bottom rule colour.' }], parts: [{ name: 'base', description: 'Header container.' }] },
  composition: { components: ['lui-heading', 'lui-text'], replaceableRegions: ['breadcrumbs', 'actions'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Responsive header wrapping actions on narrow viewports.', multiline: true, resizable: false, overflow: 'visible' },
});
