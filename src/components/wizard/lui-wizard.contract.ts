import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { STEP_ITEM_SCHEMA, STEP_ITEMS_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.wizard',
    name: 'Wizard',
    description: 'Composable multi-step workflow container combining Stepper header, slotted step body, and navigation footer without owning validation or persistence.',
    category: 'navigation',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-wizard',
    entrypoint: '@simplelambda/lambdaui/wizard',
    kind: 'composite',
    stability: 'beta',
  },
  properties: [
    { name: 'steps', concept: 'content', type: 'array', description: 'Step definitions forwarded to Stepper.', default: [], bindable: true, visuallyEditable: true, schema: STEP_ITEMS_SCHEMA, editor: { control: 'array', constraints: { uniqueItemKey: 'id' } } },
    { name: 'current', concept: 'state', type: 'number', description: 'Active zero-based step index.', default: 0, min: 0, reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'nextDisabled', concept: 'state', type: 'boolean', description: 'Disables advancing to the next step or finishing.', default: false, attribute: 'next-disabled', reflectsAttribute: true },
    { name: 'busy', concept: 'state', type: 'boolean', description: 'Shows loading indicator on the finish button and disables navigation.', default: false, reflectsAttribute: true },
    { name: 'previousLabel', concept: 'content', type: 'string', description: 'Back button label.', default: 'Back', attribute: 'previous-label', translatable: true },
    { name: 'nextLabel', concept: 'content', type: 'string', description: 'Continue button label.', default: 'Continue', attribute: 'next-label', translatable: true },
    { name: 'finishLabel', concept: 'content', type: 'string', description: 'Final step button label.', default: 'Finish', attribute: 'finish-label', translatable: true },
    { name: 'cancelLabel', concept: 'content', type: 'string', description: 'Cancel button label.', default: 'Cancel', attribute: 'cancel-label', translatable: true },
    { name: 'showCancel', concept: 'config', type: 'boolean', description: 'Shows or hides the cancel button.', default: true, attribute: 'show-cancel' },
  ],
  states: [
    { name: 'busy', kind: 'functional', description: 'Wizard submission in progress.', controllable: true, observable: true, previewable: true, property: 'busy' },
  ],
  events: [
    { name: 'lui-step-change', standard: false, description: 'Emitted when the active step index changes.', when: 'User navigates between steps.', type: 'CustomEvent<{ previous: number; current: number; step?: StepItem }>', payloadSchema: { type: 'object', properties: { previous: { type: 'number' }, current: { type: 'number' }, step: STEP_ITEM_SCHEMA }, required: ['previous', 'current'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'current', payloadProperty: 'current', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-finish', standard: false, description: 'Emitted when the user activates the finish button on the final step.', when: 'User clicks Finish.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
    { name: 'lui-cancel', standard: false, description: 'Emitted when the user activates the cancel button.', when: 'User clicks Cancel.', type: 'CustomEvent<undefined>', bubbles: true, composed: true, cancelable: false, userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [
    { name: '', description: 'Active step content.', cardinality: 'multiple' },
  ],
  styles: {
    hostDisplay: 'block',
    tokens: [{ name: '--lui-surface', layer: 'semantic', description: 'Wizard surface background.' }],
    parts: [
      { name: 'base', description: 'Outer wizard card.' },
      { name: 'header', description: 'Stepper header region.' },
      { name: 'body', description: 'Step content region.' },
      { name: 'footer', description: 'Navigation footer.' },
    ],
  },
  composition: { components: ['lui-stepper', 'lui-button'], replaceableRegions: [''] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Full-width wizard container.', multiline: true, resizable: false, overflow: 'hidden' },
  editor: {
    category: 'navigation',
    icon: 'layers',
    description: 'Multi-step wizard with stepper header and navigation footer.',
    defaultInsertProps: {
      current: 0,
      steps: [
        { id: 'step-1', label: 'Details' },
        { id: 'step-2', label: 'Options' },
        { id: 'step-3', label: 'Confirm' },
      ],
    },
    defaultSlotContent: 'Configure your step content here.',
  },
});
