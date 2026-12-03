import { expect, test } from '@playwright/test';

test('toolbar moves focus across regions in visual order and preserves native text keys', async ({ page }) => {
  await page.goto('/examples/components/toolbar.html');
  const toolbar = page.locator('#document-toolbar');
  const undo = toolbar.getByRole('button', { name: 'Undo last edit' });
  const preview = toolbar.getByRole('button', { name: 'Show preview' });
  const save = toolbar.getByRole('button', { name: 'Save draft' });
  await undo.focus();
  await page.keyboard.press('ArrowRight');
  await expect(preview).toBeFocused();
  await page.keyboard.press('End');
  await expect(save).toBeFocused();
  await expect(toolbar.getByRole('tooltip')).toHaveText('Save draft');
  await page.keyboard.press('Home');
  await expect(undo).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(preview).not.toBeFocused();
  await expect(save).not.toBeFocused();

  await toolbar.evaluate((bar) => {
    const input = document.createElement('input');
    input.type = 'search';
    input.setAttribute('aria-label', 'Find in note');
    bar.append(input);
  });
  const search = toolbar.getByRole('searchbox', { name: 'Find in note' });
  await search.fill('Notes');
  await search.press('Home');
  await expect(search).toBeFocused();
  await expect.poll(() => search.evaluate((input) => (input as HTMLInputElement).selectionStart)).toBe(0);
  await preview.click();
  await expect(preview).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.note')).toBeHidden();
  const narrowBar = page.getByRole('toolbar', { name: 'Document commands' });
  await expect.poll(() => narrowBar.evaluate((bar) => bar.scrollWidth > bar.clientWidth)).toBe(true);
});

test('toolbar handles RTL and column navigation', async ({ page }) => {
  await page.goto('/examples/components/toolbar.html?dir=rtl');
  const toolbar = page.locator('#document-toolbar');
  await toolbar.getByRole('button', { name: 'Undo last edit' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(toolbar.getByRole('button', { name: 'Show preview' })).toBeFocused();
  await expect(page.getByRole('toolbar', { name: 'Document tools' })).toBeVisible();
  const rail = page.locator('lui-toolbar[label="Document tools"]');
  await rail.getByRole('button', { name: 'Text tool' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(rail.getByRole('button', { name: 'Link tool' })).toBeFocused();
});

test('picker searches, previews and selects locally while paging limits the DOM', async ({ page }) => {
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).hostname === '127.0.0.1') return route.continue();
    return route.abort();
  });
  await page.goto('/examples/components/icon-picker.html');
  const picker = page.locator('lui-icon-picker');
  await expect(picker.locator('[part=option]')).toHaveCount(24);
  await picker.getByRole('button', { name: 'Next' }).click();
  await expect(picker.locator('[part=pagination] output')).toContainText('25–48');
  const search = picker.getByRole('searchbox', { name: 'Search icons' });
  await search.fill('base de datos');
  const result = picker.getByRole('button', { name: 'Database', exact: true });
  await expect(result.locator('svg')).toBeVisible();
  await search.press('Tab');
  await expect(picker.getByRole('combobox', { name: 'Category', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(result).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(picker).toHaveAttribute('value', 'database');
  await picker.getByRole('button', { name: 'Clear selection' }).click();
  await expect(picker.getByText('No icon selected')).toBeVisible();
});

test('standalone gallery previews icons with the browser offline', async ({ context, page }) => {
  const { existsSync } = await import('node:fs');
  const file = new URL('../../dist-examples/standalone/components/icon-picker.html', import.meta.url);
  test.skip(!existsSync(file), 'Build the standalone gallery with npm run build:examples');
  await context.setOffline(true);
  await page.goto(file.href);
  const picker = page.locator('lui-icon-picker');
  await picker.getByRole('searchbox').fill('folder open');
  const folder = picker.getByRole('button', { name: 'Folder Open', exact: true });
  await expect(folder.locator('svg')).toBeVisible();
  await folder.click();
  await expect(picker.locator('[part=selection] output')).toHaveText('Folder Open');
});

test('focused mobile shell leaves room for the document and its zoom actions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/examples/compositions/focused-preview.html');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.locator('#preview-shell [part=sidebar]')).toBeHidden();
  await expect(page.locator('#preview-shell [part=aside]')).toBeHidden();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.locator('#zoom-level')).toHaveText('125%');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('shell aside and an end-positioned navigation panel adapt independently', async ({ page }) => {
  await page.goto('/examples/compositions/focused-preview.html');
  const shell = page.locator('#preview-shell');
  await shell.evaluate((el) => {
    (el as HTMLElement).style.inlineSize = '420px';
    const sidebar = document.createElement('lui-sidebar');
    sidebar.slot = 'aside';
    sidebar.position = 'end';
    sidebar.resizable = true;
    el.append(sidebar);
  });
  const aside = shell.locator('[part=aside]');
  await expect(aside).toBeHidden();
  await shell.evaluate((el) => el.setAttribute('aside-mode', 'inline'));
  await expect(aside).toBeVisible();
  const resize = shell.getByRole('separator', { name: 'Resize sidebar' });
  await resize.focus();
  await resize.press('ArrowLeft');
  await expect(resize).toHaveAttribute('aria-valuenow', '260');
});
