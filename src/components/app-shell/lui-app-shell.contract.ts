import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.app-shell',
    name: 'AppShell',
    description: 'Reusable application frame combining sidebar, header, scrollable main content, optional aside panel, and footer without owning routing.',
    category: 'layout',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-app-shell',
    entrypoint: '@simplelambda/lambdaui/app-shell',
    kind: 'layout',
    stability: 'beta',
  },
  properties: [
    { name: 'sidebarMode', concept: 'layout', type: 'enum', description: 'Responsive sidebar strategy: auto switches to overlay below 48rem container width.', default: 'auto', allowedValues: ['auto', 'inline', 'overlay'], attribute: 'sidebar-mode', reflectsAttribute: true, visuallyEditable: true },
    { name: 'sidebarOpen', concept: 'state', type: 'boolean', description: 'Opens the sidebar drawer when in overlay mode.', default: false, attribute: 'sidebar-open', reflectsAttribute: true, bindable: true },
    { name: 'padding', concept: 'layout', type: 'enum', description: 'Main region padding preset.', default: 'default', allowedValues: ['default', 'none'], reflectsAttribute: true, visuallyEditable: true },
    { name: 'asideMode', concept: 'layout', type: 'enum', description: 'Auto hides the aside on narrow shells. Inline keeps it visible.', default: 'auto', allowedValues: ['auto', 'inline'], attribute: 'aside-mode', reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [
    { name: 'sidebar-open', kind: 'functional', description: 'Overlay sidebar is visible.', controllable: true, observable: true, previewable: true, property: 'sidebarOpen' },
  ],
  events: [
    { name: 'lui-sidebar-close', standard: false, description: 'Fired when the user dismisses the overlay sidebar backdrop.', when: 'User clicks the backdrop or presses Escape while the overlay is open.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, updatesProperty: 'sidebarOpen', userInitiatedOnly: true, whenDisabledOrReadonly: 'allowed' },
  ],
  slots: [
    { name: 'sidebar', description: 'Leading navigation sidebar (e.g. <lui-sidebar>).', cardinality: 'optional' },
    { name: 'header', description: 'Top header or toolbar.', cardinality: 'optional' },
    { name: '', description: 'Primary scrollable main workspace content.', cardinality: 'multiple' },
    { name: 'aside', description: 'Optional trailing inspector or secondary panel.', cardinality: 'optional' },
    { name: 'footer', description: 'Optional bottom status bar or footer.', cardinality: 'optional' },
  ],
  styles: {
    hostDisplay: 'flex',
    tokens: [
      { name: '--lui-bg', layer: 'semantic', description: 'Main workspace background.' },
      { name: '--lui-app-shell-aside-width', layer: 'component', description: 'Inline width of the aside.' },
      { name: '--lui-app-shell-aside-padding', layer: 'component', description: 'Internal aside spacing.' },
    ],
    parts: [
      { name: 'base', description: 'Outer shell wrapper.' },
      { name: 'header', description: 'Top header container.' },
      { name: 'sidebar', description: 'Leading panel container.' },
      { name: 'main', description: 'Scrollable <main> workspace.' },
      { name: 'aside', description: 'Trailing aside container.' },
      { name: 'footer', description: 'Bottom footer container.' },
    ],
  },
  composition: { replaceableRegions: ['sidebar', 'header', '', 'aside', 'footer'] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-height flex shell with independent scroll regions.', multiline: false, resizable: false, overflow: 'hidden' },
});
