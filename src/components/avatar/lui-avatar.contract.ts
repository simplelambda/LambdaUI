import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';

export const contract = defineContract({
  identity: {
    id: 'lui.avatar',
    name: 'Avatar',
    description: 'User or entity visual badge displaying an image or initials fallback.',
    category: 'content',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-avatar',
    entrypoint: '@simplelambda/lambdaui/avatar',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'src', concept: 'content', type: 'resource', description: 'Optional image URL.', default: '', reflectsAttribute: true },
    { name: 'alt', concept: 'content', type: 'string', description: 'Accessible alt text for the image.', default: '', reflectsAttribute: true, translatable: true },
    { name: 'initials', concept: 'content', type: 'string', description: 'Fallback initials when no image is shown.', default: '', reflectsAttribute: true },
    { name: 'size', concept: 'size', type: 'enum', description: 'Avatar diameter.', default: 'md', allowedValues: ['sm', 'md', 'lg'], reflectsAttribute: true },
  ],
  states: [],
  events: [],
  slots: [],
  styles: { hostDisplay: 'inline-flex', tokens: [{ name: '--lui-accent-subtle', layer: 'semantic', description: 'Initials background.' }], parts: [{ name: 'base', description: 'Avatar circle.' }] },
  layout: { intrinsicSize: 'fixed', sizingModes: ['fixed'], canGrow: false, canShrink: false, flexGridBehavior: 'Fixed circular inline-flex box.', multiline: false, resizable: false, overflow: 'hidden' },
});
