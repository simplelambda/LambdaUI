import { css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';
import { distributionStyles, layoutAlignments, spacing, type LayoutGap } from '../../core/layout.js';

const actions = 'lui-button, lui-icon-button, lui-toggle-button, lui-cycle-button, button, a[href]';
const composites = 'lui-toolbar, [role="toolbar"], [role="menu"], [role="listbox"], lui-segmented-control, lui-tabs, lui-select, lui-combobox, lui-popover';
const nativeFocusGroup = typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype;

export class LuiToolbar extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; text-align: inherit; min-inline-size: 0; }
      .bar {
        display: flex;
        flex-wrap: wrap;
        align-items: var(--_align);
        justify-content: var(--_justify);
        gap: var(--lui-toolbar-gap, var(--_gap));
        padding: var(--lui-toolbar-padding, var(--lui-space-2) var(--lui-space-3));
        background: var(--lui-toolbar-background, var(--lui-surface));
        border: var(--lui-toolbar-border, 1px solid var(--lui-border));
        border-radius: var(--lui-toolbar-radius, var(--lui-radius-md));
      }
      :host([variant='plain']) .bar {
        background: var(--lui-toolbar-background, transparent);
        border: var(--lui-toolbar-border, 0);
        border-radius: var(--lui-toolbar-radius, 0);
      }
      :host([padding='none']) .bar { padding: var(--lui-toolbar-padding, 0); }
      :host([padding='sm']) .bar { padding: var(--lui-toolbar-padding, var(--lui-space-1)); }
      :host([padding='lg']) .bar { padding: var(--lui-toolbar-padding, var(--lui-space-3) var(--lui-space-4)); }
      :host([wrap='nowrap']) .bar { flex-wrap: nowrap; }
      :host([overflow='auto']) .bar {
        overflow: auto;
        scroll-padding: var(--lui-space-1);
      }
      :host([orientation='vertical']) .bar {
        flex-direction: column;
        inline-size: fit-content;
        max-inline-size: 100%;
        min-block-size: 100%;
      }
      .cluster {
        display: flex;
        flex-wrap: inherit;
        flex-direction: inherit;
        align-items: inherit;
        gap: inherit;
        min-inline-size: min-content;
        max-inline-size: 100%;
      }
      .bar:not(.has-regions) .start { display: contents; }
      .cluster[hidden] { display: none; }
      .bar.auto .end { margin-inline-start: auto; }
      .bar.auto.has-center .edge { flex: 1 1 0%; }
      .bar.auto .end { justify-content: flex-end; }
      :host([orientation='vertical']) .bar.auto .end {
        margin-inline-start: 0;
        margin-block-start: auto;
      }
    `,
  ];

  @property({ type: String, reflect: true }) label = 'Toolbar';
  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  @property({ type: String, reflect: true }) align: 'auto' | (typeof layoutAlignments)[number] = 'auto';
  @property({ type: String, reflect: true }) justify: 'auto' | keyof typeof distributionStyles = 'auto';
  @property({ type: String, reflect: true }) gap: LayoutGap = '2';
  @property({ type: String, reflect: true }) wrap: 'wrap' | 'nowrap' = 'wrap';
  @property({ type: String, reflect: true }) overflow: 'visible' | 'auto' = 'visible';
  @property({ type: String, reflect: true }) variant: 'default' | 'plain' = 'default';
  @property({ type: String, reflect: true }) padding: 'none' | 'sm' | 'md' | 'lg' = 'md';

  @state() private hasStart = false;
  @state() private hasCenter = false;
  @state() private hasEnd = false;

  private active?: HTMLElement;
  private managed = new Map<HTMLElement, string | null>();
  private observer?: MutationObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    if (nativeFocusGroup) return;
    this.observer = new MutationObserver(this.handleMutations);
    this.observer.observe(this, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ['slot', 'disabled', 'hidden', 'inert', 'open', 'href', 'tabindex'],
    });
    this.syncTabStops();
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    for (const [item, value] of this.managed) this.restoreTabIndex(item, value);
    this.managed.clear();
    super.disconnectedCallback();
  }

  private handleMutations = (records: MutationRecord[]): void => {
    for (const record of records) {
      if (record.attributeName !== 'tabindex' || !(record.target instanceof HTMLElement)) continue;
      const item = record.target;
      if (!this.managed.has(item)) continue;
      const expected = item === this.active ? this.managed.get(item) ?? null : '-1';
      const current = item.getAttribute('tabindex');
      if (current !== expected) this.managed.set(item, current);
    }
    this.syncTabStops();
  };

  private restoreTabIndex(item: HTMLElement, value: string | null): void {
    if (item.getAttribute('tabindex') === value) return;
    if (value === null) item.removeAttribute('tabindex');
    else item.setAttribute('tabindex', value);
  }

  private getActions(): HTMLElement[] {
    const slots = this.renderRoot?.querySelectorAll('slot') ?? [];
    const result: HTMLElement[] = [];
    for (const slot of slots) {
      for (const root of slot.assignedElements({ flatten: true })) {
        const descendants = root.querySelectorAll<HTMLElement>(actions);
        for (const item of [root, ...descendants]) {
          if (!(item instanceof HTMLElement) || !item.matches(actions)) continue;
          if (item.parentElement?.closest(composites) !== this) continue;
          if (item.parentElement?.closest(actions)) continue;
          const original = this.managed.has(item) ? this.managed.get(item) : item.getAttribute('tabindex');
          if (original != null && Number(original) < 0) continue;
          if (item.matches(':disabled, [disabled]') || item.closest('[hidden], [inert]')) continue;
          if (item.checkVisibility?.({ checkVisibilityCSS: true }) === false) continue;
          result.push(item);
        }
      }
    }
    return result;
  }

  private syncTabStops = (): void => {
    if (nativeFocusGroup || !this.isConnected) return;
    const items = this.getActions();
    const available = new Set(items);
    for (const [item, value] of this.managed) {
      if (available.has(item)) continue;
      this.restoreTabIndex(item, value);
      this.managed.delete(item);
    }
    if (!this.active || !available.has(this.active)) this.active = items[0];
    for (const item of items) {
      if (!this.managed.has(item)) this.managed.set(item, item.getAttribute('tabindex'));
      const original = this.managed.get(item) ?? null;
      this.restoreTabIndex(item, item === this.active ? original : '-1');
    }
  };

  private handleSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot.assignedNodes().some((node) =>
      node.nodeType === Node.ELEMENT_NODE || Boolean(node.textContent?.trim()));
    if (slot.name === 'center') this.hasCenter = hasContent;
    else if (slot.name === 'end') this.hasEnd = hasContent;
    else this.hasStart = hasContent;
    void this.updateComplete.then(this.syncTabStops);
  };

  private handleFocus = (event: FocusEvent): void => {
    if (nativeFocusGroup) return;
    const item = this.getActions().find((action) => event.composedPath().includes(action));
    if (!item) return;
    this.active = item;
    this.syncTabStops();
  };

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (nativeFocusGroup || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const vertical = this.orientation === 'vertical';
    const rtl = !vertical && this.isRtl;
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    if (![next, previous, 'Home', 'End'].includes(event.key)) return;

    const items = this.getActions();
    const index = items.findIndex((item) => event.composedPath().includes(item));
    if (index < 0 || items.length < 2) return;
    const offset = event.key === next ? 1 : -1;
    const target = event.key === 'Home' ? 0
      : event.key === 'End' ? items.length - 1
      : (index + offset + items.length) % items.length;
    event.preventDefault();
    items[target]?.focus();
  };

  override render() {
    const align = layoutAlignments.includes(this.align as (typeof layoutAlignments)[number])
      ? this.align : this.orientation === 'vertical' ? 'stretch' : 'center';
    const justify = Object.hasOwn(distributionStyles, this.justify)
      ? distributionStyles[this.justify as keyof typeof distributionStyles] : 'flex-start';
    return html`
      <div
        part="base"
        class="bar ${this.justify === 'auto' ? 'auto' : ''} ${this.hasCenter || this.hasEnd ? 'has-regions' : ''} ${this.hasCenter ? 'has-center' : ''}"
        style=${styleMap({ '--_align': align, '--_justify': justify, '--_gap': spacing(this.gap, '2') })}
        role="toolbar"
        aria-label=${this.label}
        aria-orientation=${this.orientation}
        focusgroup=${this.orientation === 'vertical' ? 'toolbar wrap block' : 'toolbar wrap'}
        @focusin=${this.handleFocus}
        @keydown=${this.handleKeyDown}
      >
        <div part="start" class="cluster edge start" ?hidden=${!this.hasStart && !(this.hasCenter && this.justify === 'auto')}>
          <slot @slotchange=${this.handleSlotChange}></slot>
        </div>
        <div part="center" class="cluster" ?hidden=${!this.hasCenter}>
          <slot name="center" @slotchange=${this.handleSlotChange}></slot>
        </div>
        <div part="end" class="cluster edge end" ?hidden=${!this.hasEnd && !(this.hasCenter && this.justify === 'auto')}>
          <slot name="end" @slotchange=${this.handleSlotChange}></slot>
        </div>
      </div>
    `;
  }
}

registerElement('lui-toolbar', LuiToolbar);
declare global { interface HTMLElementTagNameMap { 'lui-toolbar': LuiToolbar; } }
