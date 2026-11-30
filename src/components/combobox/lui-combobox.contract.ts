import { defineContract, CONTRACT_VERSION } from '../../contract/types.js';
import { LISTBOX_OPTION_SCHEMA, LISTBOX_OPTIONS_SCHEMA } from '../../contract/schemas.js';

export const contract = defineContract({
  identity: {
    id: 'lui.combobox',
    name: 'Combobox',
    description: 'Searchable single-value selector sharing listbox navigation and OverlayController with Select.',
    category: 'selection',
    contractVersion: CONTRACT_VERSION,
    package: '@simplelambda/lambdaui',
    tagName: 'lui-combobox',
    entrypoint: '@simplelambda/lambdaui/combobox',
    kind: 'component',
    stability: 'beta',
  },
  properties: [
    { name: 'options', concept: 'content', type: 'array', description: 'Filterable list of ListboxOption items.', default: [], bindable: true, visuallyEditable: true, schema: LISTBOX_OPTIONS_SCHEMA, editor: { control: 'array', constraints: { uniqueItemKey: 'value' } } },
    { name: 'value', concept: 'content', type: 'string', description: 'Selected option value.', default: '', reflectsAttribute: true, bindable: true, visuallyEditable: true },
    { name: 'placeholder', concept: 'content', type: 'string', description: 'Input placeholder.', default: 'Search options…', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'label', concept: 'content', type: 'string', description: 'Accessible name.', default: '', reflectsAttribute: true, translatable: true, visuallyEditable: true },
    { name: 'emptyMessage', concept: 'content', type: 'string', description: 'Text shown when filter matches no options.', default: 'No matching options', attribute: 'empty-message', translatable: true, visuallyEditable: true },
    { name: 'disabled', concept: 'state', type: 'boolean', description: 'Disables combobox.', default: false, reflectsAttribute: true, visuallyEditable: true },
  ],
  states: [{ name: 'disabled', kind: 'functional', description: 'Combobox disabled.', controllable: true, observable: true, previewable: true, property: 'disabled' }],
  events: [
    { name: 'lui-change', standard: false, description: 'Fired when user selects an option.', when: 'User clicks or presses Enter on an option.', type: 'CustomEvent<{ value: string; option: ListboxOption }>', payloadSchema: { type: 'object', properties: { value: { type: 'string' }, option: LISTBOX_OPTION_SCHEMA }, required: ['value', 'option'] }, bubbles: true, composed: true, cancelable: false, updatesProperty: 'value', userInitiatedOnly: true, whenDisabledOrReadonly: 'suppressed' },
  ],
  slots: [],
  styles: { hostDisplay: 'block', tokens: [{ name: '--lui-surface-overlay', layer: 'semantic', description: 'Dropdown surface.' }], parts: [{ name: 'input', description: 'Filter <input>.' }, { name: 'listbox', description: 'Floating options list.' }] },
  layout: { intrinsicSize: 'fill-inline', sizingModes: ['auto', 'fill'], canGrow: true, canShrink: true, flexGridBehavior: 'Fills inline width.', multiline: false, resizable: false, overflow: 'hidden' },
  editor: {
    category: 'selection',
    icon: 'search',
    description: 'Searchable single-value selector.',
    defaultInsertProps: {
      placeholder: 'Search frameworks…',
      options: [
        { value: 'lit', label: 'Lit' },
        { value: 'react', label: 'React' },
        { value: 'vue', label: 'Vue' },
      ],
    },
  },
});
