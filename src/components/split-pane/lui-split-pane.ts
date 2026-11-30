import { css, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';

export class LuiSplitPane extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 12rem;
      }
      .container {
        display: flex;
        flex-direction: row;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        border: 1px solid var(--lui-border);
        border-radius: var(--lui-radius-md);
        overflow: hidden;
        background: var(--lui-surface);
      }
      :host([orientation='vertical']) .container {
        flex-direction: column;
      }
      .pane {
        min-width: 0;
        min-height: 0;
        overflow: auto;
      }
      .end {
        flex: 1 1 0%;
      }
      .divider {
        flex: 0 0 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--lui-surface-subtle);
        border-inline: 1px solid var(--lui-border);
        cursor: col-resize;
        touch-action: none;
        user-select: none;
      }
      :host([orientation='vertical']) .divider {
        border-inline: 0;
        border-block: 1px solid var(--lui-border);
        cursor: row-resize;
      }
      .divider[aria-disabled='true'] {
        flex-basis: 1px;
        border: 0;
        background: var(--lui-border);
        cursor: default;
      }
      .divider:hover:not([aria-disabled='true']),
      .divider:focus-visible {
        background: var(--lui-accent-subtle);
      }
      .divider:focus-visible { ${focusRingMixin} outline-offset: -2px; }
    `,
  ];

  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  @property({ type: Number }) ratio = 50;
  @property({ type: Number }) min = 15;
  @property({ type: Number }) max = 85;
  @property({ type: Boolean, reflect: true }) resizable = true;
  @property({ type: String, attribute: 'divider-label' }) dividerLabel = 'Resize panes';

  @query('.container') private _container?: HTMLElement;
  private _cleanupDrag?: () => void;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._cleanupDrag?.();
    this._cleanupDrag = undefined;
  }

  private clamp(val: number): number {
    return Math.round(Math.min(this.max, Math.max(this.min, val)) * 10) / 10;
  }

  private updateRatio(next: number): void {
    const clamped = this.clamp(next);
    if (clamped === this.ratio) return;
    this.ratio = clamped;
    this.emit('lui-resize', { ratio: clamped });
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (!this.resizable || !this._container) return;
    e.preventDefault();
    this._cleanupDrag?.();
    const target = e.currentTarget as HTMLElement;
    try {
      target.setPointerCapture?.(e.pointerId);
    } catch {
      // Synthetic events may not have active pointer capture.
    }
    const rect = this._container.getBoundingClientRect();
    const isVert = this.orientation === 'vertical';
    const rtl = !isVert && this.isRtl;

    const onMove = (ev: PointerEvent) => {
      const pct = isVert
        ? ((ev.clientY - rect.top) / (rect.height || 1)) * 100
        : rtl
          ? ((rect.right - ev.clientX) / (rect.width || 1)) * 100
          : ((ev.clientX - rect.left) / (rect.width || 1)) * 100;
      this.updateRatio(pct);
    };
    const stop = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      target.removeEventListener('lostpointercapture', stop);
      this._cleanupDrag = undefined;
    };
    this._cleanupDrag = stop;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    target.addEventListener('lostpointercapture', stop);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.resizable) return;
    const isVert = this.orientation === 'vertical';
    const step = e.shiftKey ? 10 : 2;
    const dir = !isVert && this.isRtl ? -1 : 1;
    if ((!isVert && e.key === 'ArrowRight') || (isVert && e.key === 'ArrowDown')) {
      e.preventDefault();
      this.updateRatio(this.ratio + step * dir);
    } else if ((!isVert && e.key === 'ArrowLeft') || (isVert && e.key === 'ArrowUp')) {
      e.preventDefault();
      this.updateRatio(this.ratio - step * dir);
    } else if (e.key === 'Home') {
      e.preventDefault();
      this.updateRatio(this.min);
    } else if (e.key === 'End') {
      e.preventDefault();
      this.updateRatio(this.max);
    }
  };

  override render() {
    const clamped = this.clamp(this.ratio);
    const startStyle = `flex: 0 0 ${clamped}%`;
    return html`
      <div class="container">
        <div part="start" class="pane start" style=${startStyle}><slot name="start"></slot></div>
        <div
          part="divider"
          class="divider"
          role="separator"
          tabindex=${this.resizable ? 0 : -1}
          aria-label=${this.dividerLabel}
          aria-orientation=${this.orientation === 'horizontal' ? 'vertical' : 'horizontal'}
          aria-valuenow=${String(clamped)}
          aria-valuemin=${String(this.min)}
          aria-valuemax=${String(this.max)}
          aria-disabled=${this.resizable ? 'false' : 'true'}
          @pointerdown=${this.handlePointerDown}
          @keydown=${this.handleKeyDown}
        ></div>
        <div part="end" class="pane end"><slot name="end"></slot></div>
      </div>
    `;
  }
}

registerElement('lui-split-pane', LuiSplitPane);
declare global { interface HTMLElementTagNameMap { 'lui-split-pane': LuiSplitPane; } }
