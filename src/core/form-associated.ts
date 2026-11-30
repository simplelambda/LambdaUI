import { LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';
import { LuiElement } from './element.js';

/**
 * Feature-detects Form-Associated Custom Elements support.
 */
export const supportsFormAssociated: boolean =
  typeof HTMLElement !== 'undefined' &&
  'attachInternals' in HTMLElement.prototype &&
  typeof ElementInternals !== 'undefined' &&
  'setFormValue' in ElementInternals.prototype;

/**
 * Base class for LambdaUI form controls participating in native HTML `<form>`
 * submission, constraint validation, reset, and `<fieldset disabled>`.
 *
 * Follows modern-web-guidance `form-associated-custom-elements`:
 * - `static formAssociated = true`
 * - `delegatesFocus: true` so focusing the host or clicking `<label for>`
 *   forwards focus to the internal native control.
 * - `formDisabledCallback` updates an internal `_formDisabled` state without
 *   mutating the host's `disabled` attribute.
 */
export abstract class LuiFormControl extends LuiElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** Name submitted with the owning `<form>`. */
  @property({ type: String, reflect: true })
  name = '';

  /** Disables the control. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Marks the control as required for form validation. */
  @property({ type: Boolean, reflect: true })
  required = false;

  /** Explicitly marks the control as invalid for styling and `aria-invalid`. */
  @property({ type: Boolean, reflect: true })
  invalid = false;

  /** Set by an enclosing `<fieldset disabled>`. Never mutates host `disabled`. */
  @state()
  protected _formDisabled = false;

  /** Effective disabled state combining host `disabled` and ancestor `<fieldset disabled>`. */
  protected get isDisabled(): boolean {
    return this.disabled || this._formDisabled;
  }

  /** Owning `<form>` element, if any. */
  get form(): HTMLFormElement | null {
    return this._internals?.form ?? null;
  }

  get validity(): ValidityState | undefined {
    return this._internals?.validity;
  }

  get validationMessage(): string {
    return this._internals?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    return this._internals?.checkValidity() ?? true;
  }

  reportValidity(): boolean {
    return this._internals?.reportValidity() ?? true;
  }

  protected setFormValue(value: File | string | FormData | null, stateValue?: File | string | FormData | null): void {
    if (supportsFormAssociated && this._internals) {
      this._internals.setFormValue(value, stateValue);
    }
  }

  protected setValidity(
    flags: ValidityStateFlags,
    message?: string,
    anchor?: HTMLElement | null,
  ): void {
    if (supportsFormAssociated && this._internals) {
      if (anchor instanceof HTMLElement) {
        this._internals.setValidity(flags, message, anchor);
      } else {
        this._internals.setValidity(flags, message);
      }
    }
  }

  /** FACE lifecycle: invoked when an ancestor `<fieldset>` toggles `disabled`. */
  formDisabledCallback(disabled: boolean): void {
    this._formDisabled = disabled;
    this.setCustomState('disabled', this.isDisabled);
  }

  /** FACE lifecycle: subclasses override to restore their default value on form reset. */
  formResetCallback(): void {
    // Subclasses implement reset behaviour.
  }

  /** FACE lifecycle: subclasses override to restore autofill / bfcache state. */
  formStateRestoreCallback(_state: string | File | FormData | null, _mode: 'restore' | 'autocomplete'): void {
    // Subclasses implement state restoration.
  }
}
