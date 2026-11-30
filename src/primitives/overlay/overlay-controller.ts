import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  size,
  type Middleware,
  type Placement,
} from '@floating-ui/dom';

export interface OverlayOptions {
  /** Preferred placement relative to the anchor element. */
  placement?: Placement;
  /** Gap in pixels between anchor and floating surface. */
  offsetPx?: number;
  /** Whether the floating element should match the anchor's inline width. */
  matchWidth?: boolean;
  /** Dismiss on Escape key. Defaults to true. */
  closeOnEscape?: boolean;
  /** Dismiss on outside pointer click. Defaults to true. */
  closeOnOutsideClick?: boolean;
  /** Callback invoked when the overlay requests closing. */
  onClose?: (reason: 'escape' | 'outside') => void;
}

/**
 * Shared floating-overlay positioning and dismissal controller.
 *
 * Centralises:
 * - Viewport-aware positioning via `@floating-ui/dom` (`flip`, `shift`, `size`).
 * - `autoUpdate` scroll/resize tracking with guaranteed cleanup on disconnect.
 * - Escape key and outside-click dismissal using `composedPath()` so Shadow DOM
 *   boundaries are handled accurately.
 * - Optional focus restoration when closing.
 */
export class OverlayController implements ReactiveController {
  private host: ReactiveControllerHost & HTMLElement;
  private cleanupAutoUpdate: (() => void) | null = null;
  private active = false;
  private anchorEl: HTMLElement | null = null;
  private floatingEl: HTMLElement | null = null;
  private options: OverlayOptions = {};
  private previousFocus: HTMLElement | null = null;

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.host = host;
    host.addController(this);
  }

  hostDisconnected(): void {
    this.detach(false);
  }

  /** Attaches positioning and dismissal listeners for an open overlay. */
  attach(anchor: HTMLElement, floating: HTMLElement, options: OverlayOptions = {}): void {
    this.detach(false);
    this.anchorEl = anchor;
    this.floatingEl = floating;
    this.options = options;
    this.active = true;
    this.previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const middleware: Middleware[] = [
      offset(options.offsetPx ?? 6),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
    ];

    if (options.matchWidth) {
      middleware.push(
        size({
          padding: 8,
          apply({ rects, availableHeight, elements }) {
            Object.assign(elements.floating.style, {
              minWidth: `${rects.reference.width}px`,
              maxHeight: `${Math.min(availableHeight, 320)}px`,
            });
          },
        }),
      );
    } else {
      middleware.push(
        size({
          padding: 8,
          apply({ availableHeight, elements }) {
            Object.assign(elements.floating.style, {
              maxHeight: `${Math.min(availableHeight, 360)}px`,
            });
          },
        }),
      );
    }

    const supportsPopover =
      typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

    if (supportsPopover) {
      floating.setAttribute('popover', 'manual');
      floating.style.margin = '0';
      try {
        floating.showPopover();
      } catch {
        // Already open or detached.
      }
    }

    const update = async () => {
      if (!this.active || !this.anchorEl || !this.floatingEl) return;
      const { x, y, placement } = await computePosition(this.anchorEl, this.floatingEl, {
        strategy: 'fixed',
        placement: options.placement ?? 'bottom-start',
        middleware,
      });
      if (!this.active || !this.floatingEl) return;
      Object.assign(this.floatingEl.style, {
        position: 'fixed',
        left: `${Math.round(x)}px`,
        top: `${Math.round(y)}px`,
      });
      this.floatingEl.setAttribute('data-placement', placement);
    };

    this.cleanupAutoUpdate = autoUpdate(anchor, floating, () => {
      void update();
    });

    if (options.closeOnEscape !== false) {
      document.addEventListener('keydown', this.handleKeyDown, true);
    }
    if (options.closeOnOutsideClick !== false) {
      document.addEventListener('pointerdown', this.handlePointerDown, true);
    }
  }

  /** Detaches listeners and optionally restores focus to the invoker. */
  detach(restoreFocus = false): void {
    this.active = false;
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
    document.removeEventListener('keydown', this.handleKeyDown, true);
    document.removeEventListener('pointerdown', this.handlePointerDown, true);
    if (
      this.floatingEl &&
      typeof HTMLElement !== 'undefined' &&
      Object.hasOwn(HTMLElement.prototype, 'popover')
    ) {
      try {
        if (this.floatingEl.matches(':popover-open')) {
          this.floatingEl.hidePopover();
        }
      } catch {
        // Ignore if already closed or disconnected.
      }
    }
    if (restoreFocus && this.previousFocus?.isConnected) {
      this.previousFocus.focus();
    }
    this.anchorEl = null;
    this.floatingEl = null;
    this.previousFocus = null;
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.active) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.options.onClose?.('escape');
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    if (!this.active) return;
    const path = event.composedPath();
    if (
      (this.anchorEl && path.includes(this.anchorEl)) ||
      (this.floatingEl && path.includes(this.floatingEl)) ||
      path.includes(this.host)
    ) {
      return;
    }
    this.options.onClose?.('outside');
  };
}
