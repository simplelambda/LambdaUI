import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

import { layoutGaps } from '../../core/layout.js';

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
    { name: 'headingLevel', concept: 'content', type: 'integer', description: 'Semantic level used for the heading property.', default: 1, min: 1, max: 6, allowedValues: [1, 2, 3, 4, 5, 6], attribute: 'heading-level', reflectsAttribute: true, visuallyEditable: true },
    { name: 'align', concept: 'layout', type: 'enum', description: 'Cross-axis alignment of the heading and actions.', default: 'start', allowedValues: ['start', 'center', 'end'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'direction', concept: 'layout', type: 'enum', description: 'Wrapping row or vertical stack.', default: 'row', allowedValues: ['row', 'column'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'gap', concept: 'layout', type: 'enum', description: 'Spacing token between heading and actions.', default: '4', allowedValues: layoutGaps, reflectsAttribute: true, visuallyEditable: true },
    { name: 'variant', concept: 'variant', type: 'enum', description: 'Plain removes the bottom rule and its spacing.', default: 'default', allowedValues: ['default', 'plain'], reflectsAttribute: true, visuallyEditable: true },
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
    { name: 'icon', description: 'Optional leading icon or visual identifier.', cardinality: 'optional' },
    { name: 'heading', description: 'Optional markup replacing the heading property.', cardinality: 'optional' },
    { name: 'description', description: 'Optional markup replacing the description property.', cardinality: 'optional' },
    { name: 'actions', description: 'Trailing actions and filters.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [
      { name: '--lui-border', layer: 'semantic', description: 'Bottom rule color.' },
      { name: '--lui-page-header-gap', layer: 'component', description: 'Space between breadcrumbs and header row.' },
      { name: '--lui-page-header-row-gap', layer: 'component', description: 'Space between identity and actions.' },
    ],
    parts: [
      { name: 'base', description: 'Header container.' },
      { name: 'row', description: 'Heading and actions layout.' },
      { name: 'identity', description: 'Icon, heading and description.' },
      { name: 'actions', description: 'Action cluster.' },
    ],
  },
  composition: { components: ['lui-heading', 'lui-text'], replaceableRegions: ['breadcrumbs', 'icon', 'heading', 'description', 'actions'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Responsive header wrapping actions on narrow viewports.', multiline: true, resizable: false, overflow: 'visible' },
});
