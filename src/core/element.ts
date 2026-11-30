import { LitElement } from 'lit';

/**
 * Safely and idempotently registers a Custom Element.
 * Guarded for SSR environments where `customElements` is undefined.
 */
export function registerElement(tagName: string, ctor: CustomElementConstructor): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ctor);
  }
}

let uidCounter = 0;

/** Generates a deterministic-prefix unique ID for ARIA associations within a shadow tree. */
export function uniqueId(prefix = 'lui'): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

/**
 * Base class for all LambdaUI components.
 * Encapsulates common helpers (typed events, `:state()` custom states, RTL check)
 * without introducing a proprietary framework or global state.
 */
export class LuiElement extends LitElement {
  protected _internals?: ElementInternals;

  constructor() {
    super();
    if (typeof this.attachInternals === 'function') {
      try {
        this._internals = this.attachInternals();
      } catch {
        // Already attached or unsupported in environment.
      }
    }
  }

  /** Dispatches a typed CustomEvent with consistent defaults. */
  protected emit<T = undefined>(
    name: string,
    detail?: T,
    options?: Partial<CustomEventInit<T>>,
  ): CustomEvent<T> {
    const event = new CustomEvent<T>(name, {
      bubbles: true,
      composed: true,
      cancelable: false,
      detail: detail as T,
      ...options,
    });
    this.dispatchEvent(event);
    return event;
  }

  /**
   * Toggles a read-only CSS custom state (`:state(name)`) via `ElementInternals.states`.
   */
  protected setCustomState(name: string, active: boolean): void {
    const states = this._internals?.states;
    if (!states) return;
    if (active) {
      states.add(name);
    } else {
      states.delete(name);
    }
  }

  /** Returns true when the element's resolved writing direction is right-to-left. */
  protected get isRtl(): boolean {
    if (this.dir === 'rtl') return true;
    if (this.dir === 'ltr') return false;
    if (typeof getComputedStyle === 'function' && this.isConnected) {
      return getComputedStyle(this).direction === 'rtl';
    }
    return false;
  }
}
