import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '../../src/styles/lambdaui.css';
import '../../src/index.js';
import type { LuiSidebar } from '../../src/components/sidebar/index.js';
import type { LuiSidebarItem } from '../../src/components/sidebar-item/index.js';
import type { LuiTabs } from '../../src/components/tabs/index.js';
import type { LuiSegmentedControl } from '../../src/components/segmented-control/index.js';
import type { LuiAppShell } from '../../src/components/app-shell/index.js';
import type { LuiCollapsible } from '../../src/components/collapsible/index.js';
import type { LuiChart } from '../../src/components/chart/index.js';
import type { LuiWizard } from '../../src/components/wizard/index.js';
import type { LuiDrawer } from '../../src/components/drawer/index.js';
import type { LuiRating } from '../../src/components/rating/index.js';
import type { LuiTreeView } from '../../src/components/tree-view/index.js';

let container: HTMLDivElement;

const nextFrames = () =>
  new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('Iteration 4 — Motion, Selection Indicator & Sidebar Deep Behavior', () => {
  it('Tabs and SegmentedControl sliding indicators match selected item geometry under reduced/no motion', async () => {
    container.setAttribute('data-lui-motion', 'none');
    container.innerHTML = `
      <lui-tabs value="a">
        <lui-tab-panel value="a" label="Overview">A</lui-tab-panel>
        <lui-tab-panel value="b" label="Longer Analytics Tab">B</lui-tab-panel>
      </lui-tabs>
      <lui-segmented-control id="seg" label="Range"></lui-segmented-control>
    `;
    const tabs = container.querySelector('lui-tabs') as LuiTabs;
    const seg = container.querySelector('#seg') as LuiSegmentedControl;
    seg.options = [
      { value: 'day', label: 'Day' },
      { value: 'quarter', label: 'Quarter' },
    ];
    seg.value = 'day';
    await tabs.updateComplete;
    await seg.updateComplete;
    await nextFrames();

    tabs.value = 'b';
    seg.value = 'quarter';
    await tabs.updateComplete;
    await seg.updateComplete;
    await nextFrames();

    const activeTab = tabs.shadowRoot?.querySelector('button[aria-selected="true"]') as HTMLElement;
    const tabInd = tabs.shadowRoot?.querySelector('.indicator') as HTMLElement;
    expect(Math.abs(tabInd.getBoundingClientRect().width - activeTab.getBoundingClientRect().width)).toBeLessThan(2);
    expect(Math.abs(tabInd.getBoundingClientRect().left - activeTab.getBoundingClientRect().left)).toBeLessThan(2);

    const activeSeg = seg.shadowRoot?.querySelector('button[aria-checked="true"]') as HTMLElement;
    const segInd = seg.shadowRoot?.querySelector('.indicator') as HTMLElement;
    expect(Math.abs(segInd.getBoundingClientRect().width - activeSeg.getBoundingClientRect().width)).toBeLessThan(2);
  });

  it('Sidebar preserves button DOM on collapse, supports keyboard resize, and keeps expandedWidth', async () => {
    container.style.height = '500px';
    container.innerHTML = `
      <lui-sidebar value="a" collapsible resizable expanded-width="260" min-width="180" max-width="360">
        <lui-sidebar-group heading="Main">
          <lui-sidebar-item value="a" icon="home">Home</lui-sidebar-item>
          <lui-sidebar-item value="b" icon="settings">Settings</lui-sidebar-item>
        </lui-sidebar-group>
      </lui-sidebar>
    `;
    const sb = container.querySelector('lui-sidebar') as LuiSidebar;
    const itemA = container.querySelector('lui-sidebar-item[value="a"]') as LuiSidebarItem;
    await sb.updateComplete;
    await itemA.updateComplete;

    // Full height check
    expect(Math.abs(sb.getBoundingClientRect().height - 500)).toBeLessThan(2);

    // Keyboard resize
    let resizedWidth = 0;
    sb.addEventListener('lui-resize', (e) => {
      resizedWidth = (e as CustomEvent<{ width: number }>).detail.width;
    });
    const resizer = sb.shadowRoot?.querySelector('.resizer') as HTMLElement;
    resizer.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await sb.updateComplete;
    expect(resizedWidth).toBe(272);
    expect(sb.expandedWidth).toBe(272);

    // Collapse & expand must keep the exact same <button> DOM node and restore expandedWidth
    const btnBefore = itemA.shadowRoot?.querySelector('button');
    sb.collapsed = true;
    await sb.updateComplete;
    await itemA.updateComplete;
    expect(itemA.shadowRoot?.querySelector('button')).toBe(btnBefore);
    expect(sb.width).toBe(60);

    sb.collapsed = false;
    await sb.updateComplete;
    expect(sb.width).toBe(272);
  });

  it('AppShell marks closed overlay sidebar inert and closes on Escape', async () => {
    container.innerHTML = `
      <lui-app-shell sidebar-mode="overlay">
        <div slot="sidebar"><button>Nav</button></div>
        <div>Main</div>
      </lui-app-shell>
    `;
    const shell = container.querySelector('lui-app-shell') as LuiAppShell;
    await shell.updateComplete;

    const sidebarWrap = shell.shadowRoot?.querySelector('.sidebar') as HTMLElement;
    expect(sidebarWrap.hasAttribute('inert')).toBe(true);

    shell.sidebarOpen = true;
    await shell.updateComplete;
    expect(sidebarWrap.hasAttribute('inert')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await shell.updateComplete;
    expect(shell.sidebarOpen).toBe(false);
    expect(sidebarWrap.hasAttribute('inert')).toBe(true);
  });

  it('Collapsible toggles inert state and emits lui-toggle', async () => {
    container.innerHTML = `<lui-collapsible heading="Details"><button>Inside</button></lui-collapsible>`;
    const col = container.querySelector('lui-collapsible') as LuiCollapsible;
    await col.updateComplete;
    const grid = col.shadowRoot?.querySelector('.panel-grid') as HTMLElement;
    expect(grid.hasAttribute('inert')).toBe(true);

    let toggled = false;
    col.addEventListener('lui-toggle', () => { toggled = true; });
    (col.shadowRoot?.querySelector('button.trigger') as HTMLButtonElement).click();
    await col.updateComplete;
    expect(toggled).toBe(true);
    expect(grid.hasAttribute('inert')).toBe(false);
  });

  it('Chart handles negative and NaN values safely and supports keyboard point selection', async () => {
    container.innerHTML = `<lui-chart type="bar" label="Variance"></lui-chart>`;
    const chart = container.querySelector('lui-chart') as LuiChart;
    chart.data = [
      { label: 'Neg', value: -20 },
      { label: 'Zero', value: 0 },
      { label: 'Bad', value: Number.NaN },
      { label: 'Pos', value: 40 },
    ];
    await chart.updateComplete;
    const bars = chart.shadowRoot?.querySelectorAll('rect.bar') ?? [];
    expect(bars.length).toBe(4);

    let pickedIdx = -1;
    chart.addEventListener('lui-point-select', (e) => {
      pickedIdx = (e as CustomEvent<{ index: number }>).detail.index;
    });
    bars[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(pickedIdx).toBe(0);
  });

  it('New priority components (Wizard, SettingsSection/Item, Drawer, Rating, ProgressRing, TreeView) work and pass axe-core', async () => {
    container.innerHTML = `
      <lui-wizard id="w"><div>Step body</div></lui-wizard>
      <lui-settings-section heading="General" description="Preferences">
        <lui-settings-item icon="bell" label="Alerts" description="Enable alerts">
          <lui-switch checked></lui-switch>
        </lui-settings-item>
      </lui-settings-section>
      <lui-drawer id="drw" heading="Filter Drawer"><div>Drawer content</div></lui-drawer>
      <lui-rating id="rat" value="3" max="5" label="Score"></lui-rating>
      <lui-progress-ring value="75" show-value label="Completion"></lui-progress-ring>
      <lui-tree-view id="tree" label="Workspace tree"></lui-tree-view>
    `;
    const wiz = container.querySelector('#w') as LuiWizard;
    wiz.steps = [
      { id: '1', label: 'First' },
      { id: '2', label: 'Second' },
    ];
    const drw = container.querySelector('#drw') as LuiDrawer;
    const rat = container.querySelector('#rat') as LuiRating;
    const tree = container.querySelector('#tree') as LuiTreeView;
    tree.items = [
      { id: 'src', label: 'src', icon: 'folder', children: [{ id: 'app', label: 'app.ts', icon: 'file' }] },
    ];
    await Promise.all([wiz.updateComplete, drw.updateComplete, rat.updateComplete, tree.updateComplete]);

    // Rating click
    let score = 0;
    rat.addEventListener('lui-change', (e) => { score = (e as CustomEvent<{ value: number }>).detail.value; });
    (rat.shadowRoot?.querySelectorAll('button')[4] as HTMLButtonElement).click();
    expect(score).toBe(5);

    // Tree expand & select
    (tree.shadowRoot?.querySelector('button.row') as HTMLButtonElement).click();
    await tree.updateComplete;
    expect(tree.expandedIds).toContain('src');
    expect(tree.selected).toBe('src');

    // Drawer open/close
    drw.show();
    await drw.updateComplete;
    expect(drw.open).toBe(true);
    drw.hide();
    await drw.updateComplete;
    expect(drw.open).toBe(false);

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
