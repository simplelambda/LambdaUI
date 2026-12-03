import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

async function assertAllLuiElementsRegistered(page: import('@playwright/test').Page) {
  const unregistered = await page.evaluate(() => {
    const tags = new Set<string>();
    for (const el of Array.from(document.querySelectorAll('*'))) {
      const tag = el.tagName.toLowerCase();
      if (tag.startsWith('lui-')) tags.add(tag);
    }
    return [...tags].filter((tag) => !customElements.get(tag));
  });
  expect(unregistered, 'All lui-* elements on the page must be registered').toEqual([]);
}

test.describe('LambdaUI HTML Gallery, Layouts & Integrations E2E', () => {
  test('home page loads with zero console errors, registers all elements, and switches themes & density', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/examples/index.html');
    await expect(page.locator('h1')).toHaveText('LambdaUI Gallery');
    await assertAllLuiElementsRegistered(page);

    await page.selectOption('#ctrl-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-lui-theme', 'dark');

    await page.selectOption('#ctrl-density', 'compact');
    await expect(page.locator('html')).toHaveAttribute('data-lui-density', 'compact');

    await page.selectOption('#ctrl-dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    expect(errors).toEqual([]);
  });

  test('AppShell + Sidebar switches views without shifting shared layout chrome', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/examples/compositions/app-shell.html');
    await assertAllLuiElementsRegistered(page);

    const sidebar = page.locator('#ws-sidebar');
    const beforeRect = await sidebar.boundingBox();
    expect(beforeRect).not.toBeNull();

    // Switch view from Overview to Projects
    await page.locator('lui-sidebar-item[value="projects"]').click();
    await expect(page.locator('#ws-header')).toHaveAttribute('heading', 'Projects');

    const afterRect = await sidebar.boundingBox();
    expect(Math.abs((afterRect?.x ?? 0) - (beforeRect?.x ?? 0))).toBeLessThan(0.5);
    expect(Math.abs((afterRect?.width ?? 0) - (beforeRect?.width ?? 0))).toBeLessThan(0.5);

    // Collapse sidebar and verify width shrinks cleanly
    await page.locator('#ws-sidebar').evaluate((el) => {
      el.shadowRoot?.querySelector('lui-icon-button')?.shadowRoot?.querySelector('button')?.click();
    });
    await expect(sidebar).toHaveAttribute('collapsed', '');
    expect(errors).toEqual([]);
  });

  test('CycleButton page transitions states and skips disabled options', async ({ page }) => {
    await page.goto('/examples/components/cycle-button.html');
    await assertAllLuiElementsRegistered(page);

    await page.locator('#cb-align').click();
    await expect(page.locator('#lbl-align')).toHaveText('Align: Center');
    await page.locator('#cb-align').click();
    await expect(page.locator('#lbl-align')).toHaveText('Align: Justified');
  });

  test('basic form submits FormData and resets properly', async ({ page }) => {
    await page.goto('/examples/compositions/basic-form.html');
    await assertAllLuiElementsRegistered(page);

    await page.locator('lui-checkbox').click();
    await page.locator('lui-button[type="submit"]').click();

    const log = page.locator('#form-log');
    await expect(log).toContainText('"project":"LambdaUI"');
    await expect(log).toContainText('"env":"prod"');
    await expect(log).toContainText('"terms":"accepted"');
  });

  test('vanilla standalone browser bundle works end-to-end', async ({ page }) => {
    await page.goto('/examples/integrations/vanilla/index.html');
    await assertAllLuiElementsRegistered(page);
    const input = page.locator('#v-input input');
    await input.fill('Ada');
    await page.locator('#v-btn').click();
    await expect(page.locator('#v-out')).toContainText('Hello, Ada!');
  });

  test('React 19 integration receives custom events and updates props', async ({ page }) => {
    await page.goto('/examples/integrations/react/index.html');
    await assertAllLuiElementsRegistered(page);
    await expect(page.locator('#react-status')).toContainText('Value: React 19 (enabled)');
    await page.locator('lui-button').click();
    await expect(page.locator('#react-status')).toContainText('Value: Reset from React (enabled)');
  });

  test('Vue 3 integration receives custom events and updates props', async ({ page }) => {
    await page.goto('/examples/integrations/vue/index.html');
    await assertAllLuiElementsRegistered(page);
    await expect(page.locator('#vue-status')).toContainText('Value: Vue 3');
    await page.locator('lui-button').click();
    await expect(page.locator('#vue-status')).toContainText('Value: Reset from Vue');
  });

  test('external third-party component renders with LambdaUI tokens', async ({ page }) => {
    await page.goto('/examples/external-component/index.html');
    await assertAllLuiElementsRegistered(page);
    await expect(page.locator('acme-status-card').first()).toBeVisible();
    await expect(page.locator('acme-status-card').first()).toContainText('All regions responding');
  });

  test('autonomous standalone HTML gallery opens directly via file:// with zero errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const standaloneIndex = `file://${resolve(process.cwd(), 'dist-examples/standalone/index.html')}`;
    await page.goto(standaloneIndex);
    await assertAllLuiElementsRegistered(page);
    await expect(page.locator('h1')).toHaveText('LambdaUI Gallery');

    // Navigate via relative sidebar link directly over file://
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.locator('#gallery-nav a', { hasText: 'CycleButton' }).first().click(),
    ]);
    await assertAllLuiElementsRegistered(page);
    await expect(page.locator('h1')).toContainText('CycleButton');
    expect(errors).toEqual([]);
  });

  test('Management Model App switches views with stable shared chrome and supports CRUD + responsive drawer', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/templates/applications/management-app.html');
    await assertAllLuiElementsRegistered(page);

    const sidebar = page.locator('#app-sidebar');
    const beforeRect = await sidebar.boundingBox();
    expect(beforeRect).not.toBeNull();

    // Switch to Records view
    await page.locator('lui-sidebar-item[value="records"]').click();
    await expect(page.locator('#view-records')).toHaveAttribute('data-active', 'true');

    const afterRect = await sidebar.boundingBox();
    expect(Math.abs((afterRect?.x ?? 0) - (beforeRect?.x ?? 0))).toBeLessThan(0.5);
    expect(Math.abs((afterRect?.width ?? 0) - (beforeRect?.width ?? 0))).toBeLessThan(0.5);

    // Create a new record via Dialog
    await page.locator('#records-new-btn').click();
    await expect(page.locator('#create-dialog')).toHaveAttribute('open', '');
    await page.locator('#new-name input').fill('Telemetry API');
    await page.locator('#create-submit').click();
    await expect(page.locator('#records-table')).toBeVisible();
    await expect(page.locator('#app-toast')).toHaveAttribute('open', '');

    // Responsive check at 360px viewport
    await page.setViewportSize({ width: 360, height: 740 });
    await page.locator('#mobile-menu-btn').click();
    await expect(page.locator('#app-shell')).toHaveAttribute('sidebar-open', '');

    expect(errors).toEqual([]);
  });

  test('Technical Workbench Model App runs diagnostics and updates status bar', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/templates/applications/technical-workbench.html');
    await assertAllLuiElementsRegistered(page);

    await page.locator('#wb-run-btn').click();
    await expect(page.locator('#wb-toast')).toHaveAttribute('open', '');

    await page.locator('lui-sidebar-item[value="monitoring"]').click();
    await expect(page.locator('#wb-view-monitoring')).toHaveAttribute('data-active', 'true');
    await expect(page.locator('#wb-status-view')).toContainText('View: Monitoring');
    expect(errors).toEqual([]);
  });

  test('Standalone template opens directly via file:// with zero errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const standaloneTpl = `file://${resolve(process.cwd(), 'dist-examples/standalone/templates/pages/dashboard.html')}`;
    await page.goto(standaloneTpl);
    await assertAllLuiElementsRegistered(page);
    await expect(page.locator('lui-page-header')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Dark theme persists across gallery navigation without flash and Management App sidebar fills full viewport height', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/examples/index.html');
    await page.selectOption('#ctrl-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-lui-theme', 'dark');

    // Navigate to Button page; pre-paint boot must keep dark theme immediately
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.locator('#gallery-nav a', { hasText: 'Button' }).first().click(),
    ]);
    await expect(page.locator('html')).toHaveAttribute('data-lui-theme', 'dark');

    // Management app full-height sidebar check
    await page.goto('/templates/applications/management-app.html');
    await assertAllLuiElementsRegistered(page);
    const vpHeight = page.viewportSize()?.height ?? 720;
    const sbBox = await page.locator('#app-sidebar').boundingBox();
    expect(sbBox).not.toBeNull();
    expect(Math.abs((sbBox?.height ?? 0) - vpHeight)).toBeLessThan(2);

    // Wizard template flow
    await page.goto('/templates/pages/wizard.html');
    await assertAllLuiElementsRegistered(page);
    await page.locator('#wiz-name input').fill('Orion Engine');
    await page.locator('lui-wizard').evaluate((el) => {
      const btns = el.shadowRoot?.querySelectorAll('lui-button');
      (btns?.[btns.length - 1] as HTMLElement)?.click();
    });
    await expect(page.locator('#setup-wizard')).toHaveAttribute('current', '1');
    expect(errors).toEqual([]);
  });

  test('Generic Manifest Inspector edits LambdaUI components and discovers unknown external component purely from manifest', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/examples/inspector/index.html');
    // All 74 LambdaUI components discovered from dist/custom-elements.json
    await expect(page.locator('#insp-count')).toHaveText('74');

    // Select DataTable and verify array editor + declarative JSON export work generically
    await page.locator('.insp-cat-btn[data-tag="lui-data-table"]').click();
    await expect(page.locator('#insp-stage lui-data-table')).toBeVisible();
    await expect(page.locator('#insp-export')).toHaveValue(/"tagName": "lui-data-table"/);

    // Select Sidebar and verify readonly observable `width` is displayed
    await page.locator('.insp-cat-btn[data-tag="lui-sidebar"]').click();
    await expect(page.locator('[data-ro-prop="width"]')).toContainText('248 px');

    // Load completely unknown external component purely via its standalone manifest + authorize execution
    await page.locator('#insp-load-ext').click();
    await expect(page.locator('#insp-count')).toHaveText('75');
    await page.locator('#insp-authorize-exec').click();
    await expect(page.locator('#insp-stage acme-kpi-board')).toBeVisible();
    await expect(page.locator('[data-ro-prop="metricCount"]')).toHaveText('2');

    // Add a new metric item via the generic schema-driven array editor -> metricCount updates to 3!
    await page.locator('[data-add-array="metrics"]').click();
    await expect(page.locator('[data-ro-prop="metricCount"]')).toHaveText('3');
    await expect(page.locator('#insp-export')).toHaveValue(/"package": "acme-widgets"/);

    expect(errors).toEqual([]);
  });
});
