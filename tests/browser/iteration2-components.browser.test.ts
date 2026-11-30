import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '../../src/styles/lambdaui.css';
import '../../src/index.js';
import type { LuiCycleButton } from '../../src/components/cycle-button/index.js';
import type { LuiSidebar } from '../../src/components/sidebar/index.js';
import type { LuiTabs } from '../../src/components/tabs/index.js';
import type { LuiSplitPane } from '../../src/components/split-pane/index.js';
import type { LuiDialog } from '../../src/components/dialog/index.js';
import type { LuiNumberInput } from '../../src/components/number-input/index.js';

let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('lui-cycle-button', () => {
  it('cycles through states, skips disabled options, keeps stable dimensions, and never uses aria-pressed', async () => {
    container.innerHTML = `<lui-cycle-button label="Mode"></lui-cycle-button>`;
    const el = container.querySelector('lui-cycle-button') as LuiCycleButton;
    el.options = [
      { value: 'off', icon: 'volume-x', label: 'Off' },
      { value: 'low', icon: 'volume-1', label: 'Low', disabled: true },
      { value: 'high', icon: 'volume-2', label: 'High', tone: 'success' },
    ];
    el.value = 'off';
    await el.updateComplete;

    const btn = el.shadowRoot?.querySelector('button') as HTMLButtonElement;
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    expect(btn.getAttribute('aria-label')).toBe('Mode: Off');
    const rect1 = el.getBoundingClientRect();

    const transitions: Array<{ from: string; to: string }> = [];
    el.addEventListener('lui-change', (e) => {
      const d = (e as CustomEvent<{ previousValue: string; value: string }>).detail;
      transitions.push({ from: d.previousValue, to: d.value });
    });

    // Click 1: skips disabled 'low', lands on 'high'
    btn.click();
    await el.updateComplete;
    expect(el.value).toBe('high');
    expect(btn.getAttribute('aria-label')).toBe('Mode: High');
    const rect2 = el.getBoundingClientRect();
    expect(Math.abs(rect2.width - rect1.width)).toBeLessThan(0.5);
    expect(Math.abs(rect2.height - rect1.height)).toBeLessThan(0.5);

    // Click 2: wraps back to 'off'
    btn.click();
    await el.updateComplete;
    expect(el.value).toBe('off');
    expect(transitions).toEqual([
      { from: 'off', to: 'high' },
      { from: 'high', to: 'off' },
    ]);

    // Programmatic update does NOT emit lui-change
    el.value = 'high';
    await el.updateComplete;
    expect(transitions.length).toBe(2);
  });

  it('handles empty options safely without throwing', async () => {
    container.innerHTML = `<lui-cycle-button label="Empty"></lui-cycle-button>`;
    const el = container.querySelector('lui-cycle-button') as LuiCycleButton;
    await el.updateComplete;
    expect(() => el.shadowRoot?.querySelector('button')?.click()).not.toThrow();
  });
});

describe('lui-sidebar, lui-tabs, lui-split-pane, lui-dialog, lui-number-input', () => {
  it('lui-sidebar propagates selection and collapse state and emits events', async () => {
    container.innerHTML = `
      <lui-sidebar collapsible value="a">
        <lui-sidebar-group heading="Main">
          <lui-sidebar-item value="a" icon="home">Home</lui-sidebar-item>
          <lui-sidebar-item value="b" icon="folder">Files</lui-sidebar-item>
        </lui-sidebar-group>
      </lui-sidebar>
    `;
    const sb = container.querySelector('lui-sidebar') as LuiSidebar;
    await sb.updateComplete;

    let selected = '';
    sb.addEventListener('lui-change', (e) => {
      selected = (e as CustomEvent<{ value: string }>).detail.value;
    });
    const itemB = sb.querySelector('lui-sidebar-item[value="b"]')!;
    itemB.shadowRoot?.querySelector('button')?.click();
    await sb.updateComplete;
    expect(selected).toBe('b');
    expect(sb.value).toBe('b');

    let collapsed = false;
    sb.addEventListener('lui-collapse', (e) => {
      collapsed = (e as CustomEvent<{ collapsed: boolean }>).detail.collapsed;
    });
    sb.shadowRoot?.querySelector('lui-icon-button')?.shadowRoot?.querySelector('button')?.click();
    await sb.updateComplete;
    expect(collapsed).toBe(true);
    expect(itemB.hasAttribute('collapsed')).toBe(true);
  });

  it('lui-tabs switches panels via keyboard and hides inactive panels', async () => {
    container.innerHTML = `
      <lui-tabs value="t1" label="Sections">
        <lui-tab-panel value="t1" label="One">Panel 1</lui-tab-panel>
        <lui-tab-panel value="t2" label="Two">Panel 2</lui-tab-panel>
      </lui-tabs>
    `;
    const tabs = container.querySelector('lui-tabs') as LuiTabs;
    await tabs.updateComplete;

    const p1 = tabs.querySelector('lui-tab-panel[value="t1"]')!;
    const p2 = tabs.querySelector('lui-tab-panel[value="t2"]')!;
    expect(p1.hasAttribute('active')).toBe(true);
    expect(p2.hasAttribute('active')).toBe(false);

    tabs.shadowRoot?.querySelector('.tablist')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await tabs.updateComplete;
    expect(tabs.value).toBe('t2');
    expect(p2.hasAttribute('active')).toBe(true);
  });

  it('lui-split-pane resizes via keyboard respecting min/max bounds', async () => {
    container.innerHTML = `
      <lui-split-pane ratio="50" min="20" max="80">
        <div slot="start">A</div>
        <div slot="end">B</div>
      </lui-split-pane>
    `;
    const sp = container.querySelector('lui-split-pane') as LuiSplitPane;
    await sp.updateComplete;

    let lastRatio = 50;
    sp.addEventListener('lui-resize', (e) => {
      lastRatio = (e as CustomEvent<{ ratio: number }>).detail.ratio;
    });

    const divider = sp.shadowRoot?.querySelector('.divider') as HTMLElement;
    divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
    await sp.updateComplete;
    expect(lastRatio).toBe(60);

    divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await sp.updateComplete;
    expect(lastRatio).toBe(80);
  });

  it('lui-dialog opens and closes cleanly and lui-number-input clamps bounds', async () => {
    container.innerHTML = `
      <lui-dialog heading="Confirm">Body</lui-dialog>
      <lui-number-input value="2" min="1" max="3" label="Count"></lui-number-input>
    `;
    const dlg = container.querySelector('lui-dialog') as LuiDialog;
    const num = container.querySelector('lui-number-input') as LuiNumberInput;
    await Promise.all([dlg.updateComplete, num.updateComplete]);

    dlg.show();
    await dlg.updateComplete;
    expect(dlg.open).toBe(true);
    dlg.hide('done');
    await dlg.updateComplete;
    expect(dlg.open).toBe(false);

    const plusBtn = num.shadowRoot?.querySelectorAll('button')[1];
    plusBtn?.click();
    await num.updateComplete;
    expect(num.value).toBe(3);
    expect(plusBtn?.disabled).toBe(true);
  });

  it('passes axe-core on composite & layout views', async () => {
    container.innerHTML = `
      <lui-page-layout>
        <lui-page-header slot="header" heading="Dashboard" description="Metrics overview"></lui-page-header>
        <lui-grid columns="2">
          <lui-metric-card label="Uptime" value="99.9%" delta="+0.1%" tone="success"></lui-metric-card>
          <lui-metric-card label="Latency" value="42ms" delta="-4ms" tone="info"></lui-metric-card>
        </lui-grid>
        <lui-alert tone="info" heading="Notice">All checks healthy.</lui-alert>
      </lui-page-layout>
    `;
    await Promise.all(
      Array.from(container.querySelectorAll('*')).map((el) =>
        'updateComplete' in el ? (el as LuiCycleButton).updateComplete : Promise.resolve(),
      ),
    );
    const results = await axe.run(container);
    const severe = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
  });
});
