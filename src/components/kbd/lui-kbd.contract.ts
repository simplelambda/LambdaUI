import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.kbd',
    name: 'Kbd',
    description: 'Visual keyboard shortcut keycap using semantic <kbd>.',
    category: 'content',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-kbd',
    entrypoint: '@simplelambda/lambdaui/kbd',
    kind: 'primitive',
    stability: 'beta',
  },
  properties: [],
  states: [],
  events: [],
  slots: [{ name: '', description: 'Key label (e.g. Ctrl, K).', cardinality: 'multiple' }],
  styles: { hostDisplay: 'inline-flex', tokens: [{ name: '--lui-font-mono', layer: 'global', description: 'Monospace font.' }], parts: [{ name: 'base', description: 'The <kbd> element.' }] },
  layout: { intrinsicSize: 'content', sizingModes: ['auto'], canGrow: false, canShrink: false, flexGridBehavior: 'Compact inline keycap.', multiline: false, resizable: false, overflow: 'hidden' },
});
