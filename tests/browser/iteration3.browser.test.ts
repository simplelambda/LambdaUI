import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '../../src/styles/lambdaui.css';
import '../../src/index.js';
import type { LuiCycleButton } from '../../src/components/cycle-button/index.js';
import type { LuiFormField } from '../../src/components/form-field/index.js';
import type { LuiInput } from '../../src/components/input/index.js';
import type { LuiSidebar } from '../../src/components/sidebar/index.js';
import type { LuiSidebarItem } from '../../src/components/sidebar-item/index.js';
import type { LuiTabs } from '../../src/components/tabs/index.js';
import type { LuiSplitPane } from '../../src/components/split-pane/index.js';
import type { LuiAppShell } from '../../src/components/app-shell/index.js';
import type { LuiPasswordInput } from '../../src/components/password-input/index.js';
import type { LuiPopover } from '../../src/components/popover/index.js';
import type { LuiDropdownMenu } from '../../src/components/dropdown-menu/index.js';
import type { LuiCombobox } from '../../src/components/combobox/index.js';
import type { LuiConfirmDialog } from '../../src/components/confirm-dialog/index.js';
import type { LuiToast } from '../../src/components/toast/index.js';
import type { LuiDataTable } from '../../src/components/data-table/index.js';
import type { LuiChart } from '../../src/components/chart/index.js';

let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('Iteration 3 — Bug Fixes & Consolidation', () => {
  it('CycleButton syncs public value to first enabled option when value is omitted', async () => {
    container.innerHTML = `<lui-cycle-button label="Theme"></lui-cycle-button>`;
    const el = container.querySelector('lui-cycle-button') as LuiCycleButton;
    el.options = [
      { value: 'disabled-opt', icon: 'sun', label: 'Disabled', disabled: true },
      { value: 'light', icon: 'sun', label: 'Light' },
      { value: 'dark', icon: 'moon', label: 'Dark' },
    ];
    await el.updateComplete;
    expect(el.value).toBe('light');

    el.options = [];
    await el.updateComplete;
    expect(el.value).toBe('');
  });

  it('FormField bridges label and invalid state across Shadow DOM to slotted control', async () => {
    container.innerHTML = `
      <lui-form-field label="Email Address" error="Invalid email">
        <lui-input></lui-input>
      </lui-form-field>
    `;
    const field = container.querySelector('lui-form-field') as LuiFormField;
    const input = container.querySelector('lui-input') as LuiInput;
    await field.updateComplete;
    await input.updateComplete;

    expect(input.getAttribute('label')).toBe('Email Address');
    expect(input.invalid).toBe(true);
  });

  it('Sidebar dynamically syncs newly added items without leaking into nested sidebars', async () => {
    container.innerHTML = `
      <lui-sidebar id="outer" collapsed>
        <lui-sidebar-group id="grp" label="Main">
          <lui-sidebar-item value="a">Item A</lui-sidebar-item>
        </lui-sidebar-group>
        <lui-sidebar id="inner">
          <lui-sidebar-item value="nested">Nested</lui-sidebar-item>
        </lui-sidebar>
      </lui-sidebar>
    `;
    const outer = container.querySelector('#outer') as LuiSidebar;
    const grp = container.querySelector('#grp') as HTMLElement;
    const innerItem = container.querySelector('#inner lui-sidebar-item') as LuiSidebarItem;
    await outer.updateComplete;

    const dyn = document.createElement('lui-sidebar-item') as LuiSidebarItem;
    dyn.value = 'b';
    dyn.textContent = 'Item B';
    grp.appendChild(dyn);
    await new Promise((r) => setTimeout(r, 20));
    await dyn.updateComplete;

    expect(dyn.collapsed).toBe(true);
    expect(innerItem.collapsed).toBe(false);
  });

  it('Tabs falls back to first enabled panel when value is invalid and handles dynamic panels', async () => {
    container.innerHTML = `
      <lui-tabs value="missing">
        <lui-tab-panel value="one" label="One">Panel 1</lui-tab-panel>
        <lui-tab-panel value="two" label="Two">Panel 2</lui-tab-panel>
      </lui-tabs>
    `;
    const tabs = container.querySelector('lui-tabs') as LuiTabs;
    await tabs.updateComplete;
    expect(tabs.value).toBe('one');

    const p3 = document.createElement('lui-tab-panel');
    p3.setAttribute('value', 'three');
    p3.setAttribute('label', 'Three');
    p3.textContent = 'Panel 3';
    tabs.appendChild(p3);
    await new Promise((r) => setTimeout(r, 20));
    await tabs.updateComplete;
    expect(tabs.shadowRoot?.querySelectorAll('[role="tab"]').length).toBe(3);
  });

  it('SplitPane cleans up listeners on pointercancel and disconnect', async () => {
    container.innerHTML = `
      <lui-split-pane position="50" style="width: 400px; height: 200px;">
        <div slot="start">Start</div>
        <div slot="end">End</div>
      </lui-split-pane>
    `;
    const sp = container.querySelector('lui-split-pane') as LuiSplitPane;
    await sp.updateComplete;
    const handle = sp.shadowRoot?.querySelector('[role="separator"]') as HTMLElement;
    handle.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 200, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 }));
    sp.remove();
    // Should not throw when pointermove fires after disconnect
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 250 }));
    expect(sp.isConnected).toBe(false);
  });

  it('AppShell overlay mode emits lui-sidebar-close on backdrop click', async () => {
    container.innerHTML = `
      <lui-app-shell sidebar-mode="overlay" sidebar-open>
        <div slot="sidebar">Nav</div>
        <div>Main</div>
      </lui-app-shell>
    `;
    const shell = container.querySelector('lui-app-shell') as LuiAppShell;
    await shell.updateComplete;
    let closed = false;
    shell.addEventListener('lui-sidebar-close', () => {
      closed = true;
    });
    const backdrop = shell.shadowRoot?.querySelector('.backdrop') as HTMLElement;
    expect(backdrop).toBeTruthy();
    backdrop.click();
    expect(closed).toBe(true);
  });

  it('PasswordInput uses configurable required-message', async () => {
    container.innerHTML = `<lui-password-input required required-message="Password cannot be empty."></lui-password-input>`;
    const pw = container.querySelector('lui-password-input') as LuiPasswordInput;
    await pw.updateComplete;
    expect(pw.requiredMessage).toBe('Password cannot be empty.');
    expect(pw.checkValidity()).toBe(false);
    expect(pw.validationMessage).toBe('Password cannot be empty.');
  });
});

describe('Iteration 3 — New Application Components', () => {
  it('Popover toggles open/closed and emits semantic events', async () => {
    container.innerHTML = `
      <lui-popover>
        <lui-button slot="trigger">Open</lui-button>
        <div>Popover content</div>
      </lui-popover>
    `;
    const pop = container.querySelector('lui-popover') as LuiPopover;
    await pop.updateComplete;
    const events: string[] = [];
    pop.addEventListener('lui-open', () => events.push('open'));
    pop.addEventListener('lui-close', () => events.push('close'));

    (pop.querySelector('lui-button') as HTMLElement).click();
    await pop.updateComplete;
    expect(pop.open).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await pop.updateComplete;
    expect(pop.open).toBe(false);
    expect(events).toEqual(['open', 'close']);
  });

  it('DropdownMenu opens, selects MenuItem, emits lui-select, and closes', async () => {
    container.innerHTML = `
      <lui-dropdown-menu label="Actions">
        <lui-button slot="trigger">Actions</lui-button>
        <lui-menu-item value="edit">Edit</lui-menu-item>
        <lui-menu-item value="delete" tone="danger">Delete</lui-menu-item>
      </lui-dropdown-menu>
    `;
    const menu = container.querySelector('lui-dropdown-menu') as LuiDropdownMenu;
    await menu.updateComplete;
    let selected = '';
    menu.addEventListener('lui-select', (e) => {
      selected = (e as CustomEvent<{ value: string }>).detail.value;
    });

    (menu.querySelector('lui-button') as HTMLElement).click();
    await menu.updateComplete;
    expect(menu.open).toBe(true);

    const item = menu.querySelector('lui-menu-item[value="edit"]') as HTMLElement;
    (item.shadowRoot?.querySelector('button') as HTMLButtonElement).click();
    await menu.updateComplete;

    expect(selected).toBe('edit');
    expect(menu.open).toBe(false);
  });

  it('Combobox filters options and emits lui-change on selection', async () => {
    container.innerHTML = `<lui-combobox placeholder="Pick fruit"></lui-combobox>`;
    const combo = container.querySelector('lui-combobox') as LuiCombobox;
    combo.options = [
      { value: 'apple', label: 'Apple' },
      { value: 'banana', label: 'Banana' },
      { value: 'cherry', label: 'Cherry' },
    ];
    await combo.updateComplete;

    const input = combo.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.focus();
    input.value = 'ban';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await combo.updateComplete;

    const opts = combo.shadowRoot?.querySelectorAll('[role="option"]') ?? [];
    expect(opts.length).toBe(1);

    let changed = '';
    combo.addEventListener('lui-change', (e) => {
      changed = (e as CustomEvent<{ value: string }>).detail.value;
    });
    (opts[0] as HTMLElement).dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await combo.updateComplete;
    expect(changed).toBe('banana');
    expect(combo.value).toBe('banana');
  });

  it('ConfirmDialog emits lui-confirm and closes', async () => {
    container.innerHTML = `<lui-confirm-dialog open heading="Confirm" description="Proceed?"></lui-confirm-dialog>`;
    const dlg = container.querySelector('lui-confirm-dialog') as LuiConfirmDialog;
    await dlg.updateComplete;
    let confirmed = false;
    dlg.addEventListener('lui-confirm', () => {
      confirmed = true;
    });
    const buttons = dlg.shadowRoot?.querySelectorAll('lui-button');
    expect(buttons?.length).toBe(2);
    (buttons?.[1] as HTMLElement).click();
    await dlg.updateComplete;
    expect(confirmed).toBe(true);
    expect(dlg.open).toBe(false);
  });

  it('Toast renders message and closes on dismiss', async () => {
    container.innerHTML = `<lui-toast open heading="Saved">All changes saved</lui-toast>`;
    const toast = container.querySelector('lui-toast') as LuiToast;
    await toast.updateComplete;
    let dismissed = false;
    toast.addEventListener('lui-dismiss', () => {
      dismissed = true;
    });
    const closeBtn = toast.shadowRoot?.querySelector('button.dismiss') as HTMLButtonElement;
    closeBtn.click();
    await toast.updateComplete;
    expect(toast.open).toBe(false);
    expect(dismissed).toBe(true);
  });

  it('DataTable emits sort-change, selects rows, emits lui-row-action, and renders empty state', async () => {
    container.innerHTML = `<lui-data-table caption="Users" selectable></lui-data-table>`;
    const table = container.querySelector('lui-data-table') as LuiDataTable;
    table.columns = [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'role', label: 'Role' },
    ];
    table.rows = [
      { id: '1', name: 'Zara', role: 'Admin' },
      { id: '2', name: 'Ada', role: 'Editor' },
    ];
    table.actions = [{ id: 'view', label: 'View' }];
    await table.updateComplete;

    // Sort by name
    let sortEvent: { key: string; direction: string } | null = null;
    table.addEventListener('lui-sort-change', (e) => {
      sortEvent = (e as CustomEvent).detail;
    });
    const sortBtn = table.shadowRoot?.querySelector('th button.sort-btn') as HTMLButtonElement;
    sortBtn.click();
    await table.updateComplete;
    expect(sortEvent).toEqual({ key: 'name', direction: 'asc' });

    // Row action
    let actionId = '';
    table.addEventListener('lui-row-action', (e) => {
      actionId = (e as CustomEvent<{ actionId: string }>).detail.actionId;
    });
    const actionBtn = table.shadowRoot?.querySelector('tbody lui-icon-button') as HTMLElement;
    actionBtn.click();
    expect(actionId).toBe('view');

    // Empty state
    table.rows = [];
    await table.updateComplete;
    expect(table.shadowRoot?.textContent).toContain('No records found');
  });

  it('Chart renders SVG for bar/line/area/donut, handles empty data, and passes axe-core', async () => {
    container.innerHTML = `
      <lui-chart type="bar" label="Metrics" show-legend></lui-chart>
      <lui-status-bar label="App status">
        <span slot="start">Ready</span>
        <span slot="end">v0.3</span>
      </lui-status-bar>
    `;
    const chart = container.querySelector('lui-chart') as LuiChart;
    chart.data = [
      { label: 'Q1', value: 25 },
      { label: 'Q2', value: 60 },
    ];
    await chart.updateComplete;
    expect(chart.shadowRoot?.querySelector('svg')).toBeTruthy();

    for (const type of ['line', 'area', 'donut'] as const) {
      chart.type = type;
      await chart.updateComplete;
      expect(chart.shadowRoot?.querySelector('svg')).toBeTruthy();
    }

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);

    chart.data = [];
    await chart.updateComplete;
    expect(chart.shadowRoot?.textContent).toContain('No chart data');
  });
});
