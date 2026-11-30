import { test, expect } from '@playwright/test';

const PAGES = [
  { name: 'home-light', url: '/examples/index.html?theme=light' },
  { name: 'home-dark', url: '/examples/index.html?theme=dark' },
  { name: 'home-oled', url: '/examples/index.html?theme=oled' },
  { name: 'home-custom', url: '/examples/index.html?theme=custom' },
  { name: 'buttons-light', url: '/examples/components/button.html?theme=light' },
  { name: 'cycle-button-light', url: '/examples/components/cycle-button.html?theme=light' },
  { name: 'select-rtl', url: '/examples/components/select.html?theme=light&dir=rtl' },
  { name: 'app-shell-dark', url: '/examples/compositions/app-shell.html?theme=dark' },
  { name: 'split-pane-light', url: '/examples/compositions/split-pane-and-master-detail.html?theme=light' },
  { name: 'dashboard-light', url: '/templates/pages/dashboard.html?theme=light' },
  { name: 'data-management-light', url: '/templates/pages/data-management.html?theme=light' },
  { name: 'management-app-light', url: '/templates/applications/management-app.html?theme=light' },
  { name: 'technical-workbench-dark', url: '/templates/applications/technical-workbench.html?theme=dark' },
  { name: 'wizard-light', url: '/templates/pages/wizard.html?theme=light' },
  { name: 'analytics-dashboard-dark', url: '/templates/pages/analytics-dashboard.html?theme=dark' },
];

for (const p of PAGES) {
  test(`visual: ${p.name}`, async ({ page }) => {
    await page.goto(p.url);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1, lui-page-header, lui-app-shell').first()).toBeVisible();
    await expect(page).toHaveScreenshot(`${p.name}.png`, {
      fullPage: true,
      maxDiffPixelRatio: 0.01,
    });
  });
}
