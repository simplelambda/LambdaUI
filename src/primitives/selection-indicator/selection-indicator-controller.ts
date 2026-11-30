import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface SelectionIndicatorOptions {
  /** Positioned ancestor container that holds the indicator element. */
  container: () => HTMLElement | null;
  /** The sliding indicator element itself (`position: absolute; pointer-events: none;`). */
  indicator: () => HTMLElement | null;
  /** Returns the currently selected item element, or `null` when nothing is selected. */
  activeItem: () => HTMLElement | null;
  /** Axis hint: `'vertical'` (Sidebar) or `'horizontal'` (Tabs, SegmentedControl). */
  orientation?: () => 'horizontal' | 'vertical';
}

/**
 * Shared, lightweight controller that smoothly glides a single persistent
 * selection indicator across items of variable width/height, groups, RTL,
 * density changes, scroll, resize, and collapse transitions.
 *
 * - Never flies in from `(0, 0)` on initial paint (`data-ready` turns on after first placement).
 * - Cleans up `ResizeObserver` and scheduled animation frames on disconnect.
 * - Respects `prefers-reduced-motion` and `[data-lui-motion]` automatically via CSS tokens.
 */
export class SelectionIndicatorController implements ReactiveController {
  private _host: ReactiveControllerHost & HTMLElement;
  private _opts: SelectionIndicatorOptions;
  private _ro: ResizeObserver | null = null;
  private _observedContainer: HTMLElement | null = null;
  private _observedActive: HTMLElement | null = null;
  private _rafId = 0;
  private _readyRafId = 0;
  private _initialized = false;

  constructor(host: ReactiveControllerHost & HTMLElement, opts: SelectionIndicatorOptions) {
    this._host = host;
    this._opts = opts;
    host.addController(this);
  }

  hostConnected(): void {
    this.scheduleSync();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (this._host.isConnected) this.scheduleSync();
      });
    }
  }

  hostDisconnected(): void {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
    if (this._readyRafId) {
      cancelAnimationFrame(this._readyRafId);
      this._readyRafId = 0;
    }
    this._ro?.disconnect();
    this._ro = null;
    this._observedContainer = null;
    this._observedActive = null;
    this._initialized = false;
  }

  /** Schedule a coalesced geometry sync on the next animation frame. */
  scheduleSync(): void {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = requestAnimationFrame(() => {
      this._rafId = 0;
      this.sync();
    });
  }

  /** Immediately measure the active item and position the indicator. */
  sync(): void {
    const container = this._opts.container();
    const indicator = this._opts.indicator();
    if (!container || !indicator) return;

    const active = this._opts.activeItem();
    this._ensureObservers(container, active);

    if (!active) {
      indicator.style.opacity = '0';
      return;
    }

    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();

    // If hidden / detached (zero box), hide indicator cleanly
    if (aRect.width === 0 && aRect.height === 0) {
      indicator.style.opacity = '0';
      return;
    }

    const x = aRect.left - cRect.left + container.scrollLeft;
    const y = aRect.top - cRect.top + container.scrollTop;

    indicator.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    indicator.style.width = `${aRect.width.toFixed(2)}px`;
    indicator.style.height = `${aRect.height.toFixed(2)}px`;
    indicator.style.opacity = '1';

    if (!this._initialized) {
      this._initialized = true;
      indicator.removeAttribute('data-ready');
      if (this._readyRafId) cancelAnimationFrame(this._readyRafId);
      this._readyRafId = requestAnimationFrame(() => {
        this._readyRafId = 0;
        indicator.setAttribute('data-ready', '');
      });
    }
  }

  private _ensureObservers(container: HTMLElement, active: HTMLElement | null): void {
    if (typeof ResizeObserver === 'undefined') return;
    if (!this._ro) {
      this._ro = new ResizeObserver(() => this.scheduleSync());
    }
    if (this._observedContainer !== container) {
      if (this._observedContainer) this._ro.unobserve(this._observedContainer);
      this._ro.observe(container);
      this._observedContainer = container;
    }
    if (this._observedActive !== active) {
      if (this._observedActive) this._ro.unobserve(this._observedActive);
      if (active) this._ro.observe(active);
      this._observedActive = active;
    }
  }
}
