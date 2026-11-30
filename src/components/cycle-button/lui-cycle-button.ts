import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import {
  actionButtonStyles,
  type ActionSize,
  type ActionTone,
} from '../../primitives/action/index.js';
import type { IconButtonVariant } from '../icon-button/index.js';
import '../icon/lui-icon.js';
import '../spinner/lui-spinner.js';

export interface CycleOption {
  value: string;
  icon: string;
  label: string;
  tone?: ActionTone;
  variant?: IconButtonVariant;
  disabled?: boolean;
}

export class LuiCycleButton extends LuiElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    baseReset,
    actionButtonStyles,
    css`
      button {
        width: var(--_height);
        padding: 0;
      }
      .action-content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .action-content lui-icon {
        transition:
          transform var(--lui-duration-state) var(--lui-ease-indicator),
          opacity var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      button:active:not(:disabled) .action-content lui-icon {
        transform: scale(calc(1 - 0.1 * var(--lui-motion-scale, 1)));
      }
    `,
  ];

  @property({ type: Array }) options: CycleOption[] = [];
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, attribute: 'default-value' }) defaultValue = '';
  @property({ type: String, reflect: true }) label = '';
  @property({ type: String, reflect: true }) variant: IconButtonVariant = 'outline';
  @property({ type: String, reflect: true }) tone: ActionTone = 'neutral';
  @property({ type: String, reflect: true }) size: ActionSize = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) loading = false;

  @query('button')
  private _button?: HTMLButtonElement;

  private _effectiveVariant: IconButtonVariant = 'outline';
  private _effectiveTone: ActionTone = 'neutral';

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.value && this.defaultValue) {
      this.value = this.defaultValue;
    }
    this.syncEffectiveVisuals();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('options') || changed.has('value') || changed.has('defaultValue')) {
      if (!Array.isArray(this.options) || this.options.length === 0) {
        if (this.value !== '') this.value = '';
      } else {
        const hasMatch = this.value && this.options.some((o) => o.value === this.value);
        if (!hasMatch) {
          const fallback =
            (this.defaultValue && this.options.find((o) => o.value === this.defaultValue)) ||
            this.options.find((o) => !o.disabled) ||
            this.options[0];
          if (fallback && this.value !== fallback.value) {
            this.value = fallback.value;
          }
        }
      }
    }
    if (changed.has('options') || changed.has('value') || changed.has('variant') || changed.has('tone')) {
      this.syncEffectiveVisuals();
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('loading')) {
      this.setCustomState('loading', this.loading);
    }
  }

  private resolveCurrentIndex(): number {
    if (!Array.isArray(this.options) || this.options.length === 0) return -1;
    if (this.value) {
      const match = this.options.findIndex((o) => o.value === this.value);
      if (match >= 0) return match;
    }
    const firstEnabled = this.options.findIndex((o) => !o.disabled);
    return firstEnabled >= 0 ? firstEnabled : 0;
  }

  private get currentOption(): CycleOption | undefined {
    const idx = this.resolveCurrentIndex();
    return idx >= 0 ? this.options[idx] : undefined;
  }

  private syncEffectiveVisuals(): void {
    const opt = this.currentOption;
    this._effectiveVariant = opt?.variant ?? this.variant;
    this._effectiveTone = opt?.tone ?? this.tone;
    if (this._effectiveVariant !== this.variant) {
      this.setAttribute('data-effective-variant', this._effectiveVariant);
    } else {
      this.removeAttribute('data-effective-variant');
    }
    if (this._effectiveTone !== this.tone) {
      this.setAttribute('data-effective-tone', this._effectiveTone);
    } else {
      this.removeAttribute('data-effective-tone');
    }
  }

  private findNextEnabledOption(): CycleOption | undefined {
    const len = this.options.length;
    if (len === 0) return undefined;
    const currentIdx = this.resolveCurrentIndex();
    for (let step = 1; step <= len; step++) {
      const idx = (currentIdx + step) % len;
      const candidate = this.options[idx];
      if (candidate && !candidate.disabled) {
        if (idx === currentIdx) return undefined;
        return candidate;
      }
    }
    return undefined;
  }

  /** Programmatically advances to the next enabled state without emitting `lui-change`. */
  cycle(): void {
    const next = this.findNextEnabledOption();
    if (!next) return;
    this.value = next.value;
  }

  override focus(options?: FocusOptions): void {
    this._button?.focus(options);
  }

  override blur(): void {
    this._button?.blur();
  }

  private handleClick = (e: MouseEvent): void => {
    if (this.disabled || this.loading) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const prev = this.currentOption?.value ?? this.value;
    const next = this.findNextEnabledOption();
    if (!next) return;
    this.value = next.value;
    this.emit('lui-change', {
      value: next.value,
      previousValue: prev,
      option: next,
    });
  };

  override render() {
    const opt = this.currentOption;
    const iconSize = this.size === 'sm' ? 'sm' : this.size === 'lg' ? 'lg' : 'md';
    const spinnerSize = this.size === 'sm' ? 'xs' : 'sm';
    const accessibleName = opt
      ? this.label
        ? `${this.label}: ${opt.label}`
        : opt.label
      : this.label || 'Cycle state';

    // Apply per-option tone/variant CSS variables inline when an option overrides defaults
    const optStyle = this.computeOptionStyle(opt);

    return html`
      <button
        part="base"
        type="button"
        style=${optStyle || nothing}
        ?disabled=${this.disabled}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-label=${accessibleName}
        title=${accessibleName}
        @click=${this.handleClick}
      >
        <span class="action-content">
          ${opt
            ? html`<lui-icon part="icon" name=${opt.icon} size=${iconSize}></lui-icon>`
            : nothing}
        </span>
        ${this.loading
          ? html`
              <span part="spinner" class="spinner-overlay">
                <lui-spinner size=${spinnerSize}></lui-spinner>
              </span>
            `
          : nothing}
      </button>
    `;
  }

  private computeOptionStyle(opt: CycleOption | undefined): string {
    if (!opt || (!opt.tone && !opt.variant)) return '';
    const v = opt.variant ?? this.variant;
    const t = opt.tone ?? this.tone;
    if (v === 'solid') {
      if (t === 'primary') return '--_bg:var(--lui-accent);--_bg-hover:var(--lui-accent-hover);--_fg:var(--lui-on-accent);--_border:transparent';
      if (t === 'neutral') return '--_bg:var(--lui-surface);--_bg-hover:var(--lui-surface-hover);--_fg:var(--lui-text-primary);--_border:var(--lui-border-strong)';
      return `--_bg:var(--lui-${t});--_bg-hover:var(--lui-${t}-hover);--_fg:var(--lui-on-${t});--_border:transparent`;
    }
    const borderVar =
      v === 'outline'
        ? t === 'primary'
          ? 'var(--lui-accent-border)'
          : t === 'neutral'
            ? 'var(--lui-border-strong)'
            : `var(--lui-${t}-border)`
        : 'transparent';
    const fgVar =
      t === 'primary'
        ? 'var(--lui-accent-text)'
        : t === 'neutral'
          ? 'var(--lui-text-primary)'
          : `var(--lui-${t}-text)`;
    const hoverVar =
      t === 'primary'
        ? 'var(--lui-accent-subtle)'
        : t === 'neutral'
          ? 'var(--lui-surface-hover)'
          : `var(--lui-${t}-subtle)`;
    return `--_bg:transparent;--_bg-hover:${hoverVar};--_fg:${fgVar};--_border:${borderVar}`;
  }
}

registerElement('lui-cycle-button', LuiCycleButton);

declare global {
  interface HTMLElementTagNameMap {
    'lui-cycle-button': LuiCycleButton;
  }
}
