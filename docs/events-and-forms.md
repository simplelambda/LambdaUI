# Events & Forms Guide

## Event Conventions

- **Standard DOM events** (`click`, `focus`, `blur`): Used whenever native semantics suffice. Disabled/loading buttons suppress clicks in capture phase and respect `event.preventDefault()`.
- **Custom LambdaUI events** (`lui-input`, `lui-change`, `lui-clear`, `lui-open`, `lui-close`, `lui-remove`): Always `bubbles: true, composed: true` with a typed `detail` payload.
- **User interaction vs. programmatic updates**: Setting `.value` or `.checked` via JavaScript updates the component and form state **without** firing `lui-input` or `lui-change`, preventing infinite loops in controlled frameworks (React, Vue, Svelte).
- **No duplicate firing**: Each user action emits one semantic event per lifecycle step (`lui-input` while editing, `lui-change` on commit).

## Form-Associated Custom Elements (FACE)

`lui-input`, `lui-textarea`, `lui-checkbox`, `lui-switch`, `lui-radio-group`, and `lui-select` extend `LuiFormControl` (`static formAssociated = true`, `delegatesFocus: true`):

- Participate natively in `new FormData(form)`.
- Integrate with `checkValidity()`, `reportValidity()`, and native form submission blocking.
- Restore `default-value` / `default-checked` on `form.reset()`.
- Respect `<fieldset disabled>` via `formDisabledCallback` without mutating the host's `disabled` attribute.
- Expose configurable validation messages (`required-message`) instead of hardcoded translations.
