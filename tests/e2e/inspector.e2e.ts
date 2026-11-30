import { expect, test } from '@playwright/test';

test.describe('Generic Manifest Inspector — Acceptance Suite (v0.5.0)', () => {
  test('1-5, 8-12: external unknown component — metadata-only gate, successive edits without stale closures, nested objects/arrays, optional add/remove, validation rejection, tokens, readonly, and events', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/examples/inspector/index.html');
    await expect(page.locator('#insp-count')).toHaveText('73');

    // 12. Inspect external manifest (metadata only — execution blocked until authorized)
    await page.locator('#insp-load-ext').click();
    await expect(page.locator('#insp-count')).toHaveText('74');
    await expect(page.locator('#insp-auth-banner')).toBeVisible();
    await expect(page.locator('#insp-stage acme-kpi-board')).toHaveCount(0);

    // Authorize execution -> live preview mounts
    await page.locator('#insp-authorize-exec').click();
    await expect(page.locator('#insp-auth-banner')).toBeHidden();
    const board = page.locator('#insp-stage acme-kpi-board');
    await expect(board).toBeVisible();
    await expect(page.locator('[data-ro-prop="metricCount"]')).toHaveText('2');

    // 1. Successive edits to multiple fields of the same object (no stale closures!)
    await page.locator('[data-schema-field="metrics.0.label"]').fill('Throughput');
    await page.locator('[data-schema-field="metrics.0.value"]').fill('2500');
    const exportedAfter1 = JSON.parse(await page.locator('#insp-export').inputValue());
    expect(exportedAfter1.properties.metrics[0].label).toBe('Throughput');
    expect(exportedAfter1.properties.metrics[0].value).toBe(2500);
    await expect(board).toContainText('Throughput');
    await expect(board).toContainText('2500');

    // 2. Nested object & nested array editing (`sections.0.threshold.warn` and `sections.0.tags`)
    await page.locator('[data-schema-field="sections.0.threshold.warn"]').fill('72');
    await page.locator('[data-add-array="sections.0.tags"]').click();
    await page.locator('[data-schema-field="sections.0.tags.2"]').fill('ap-south');
    const exportedAfter2 = JSON.parse(await page.locator('#insp-export').inputValue());
    expect(exportedAfter2.properties.sections[0].threshold.warn).toBe(72);
    expect(exportedAfter2.properties.sections[0].tags).toContain('ap-south');
    await expect(board).toContainText('warn 72');
    await expect(board).toContainText('ap-south');

    // 4. Reject invalid configuration (`refreshSeconds` max is 300) — live component must keep previous valid value (30)
    await page.locator('#insp-prop-refreshSeconds').fill('999');
    await expect(page.locator('[data-prop-error="refreshSeconds"]')).toContainText('<= 300');
    expect(await board.evaluate((el) => (el as HTMLElement & { refreshSeconds: number }).refreshSeconds)).toBe(30);

    // 5. Add and remove optional field (`sections.0.note`)
    await page.locator('[data-add-optional="sections.0.note"]').click();
    await page.locator('[data-schema-field="sections.0.note"]').fill('Checked hourly');
    await expect(board).toContainText('Checked hourly');
    await page.locator('[data-remove-optional="sections.0.note"]').click();
    const exportedAfter5 = JSON.parse(await page.locator('#insp-export').inputValue());
    expect('note' in exportedAfter5.properties.sections[0]).toBe(false);

    // 8. Token customization
    await page.locator('[data-token-name="--acme-card-accent"]').fill('#e11d48');
    const accentVal = await board.evaluate((el) => el.style.getPropertyValue('--acme-card-accent'));
    expect(accentVal).toBe('#e11d48');

    // 9. Readonly observable updates when array grows
    await page.locator('[data-add-array="metrics"]').click();
    await expect(page.locator('[data-ro-prop="metricCount"]')).toHaveText('3');

    // 10. Event logging without mutating declarative docConfig
    await board.locator('.tile').first().click();
    await expect(page.locator('#insp-events')).toContainText('acme-metric-click');
    await expect(page.locator('#insp-events')).toContainText('"label":"Throughput"');

    expect(errors).toEqual([]);
  });

  test('3, 6, 7, 11: recursive TreeView schema, named slots, declarative component composition, and JSON reconstruction', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/examples/inspector/index.html');

    // 3. Recursive TreeView (`$defs`/`$ref`) — edit nested child label directly in schema editor
    await page.locator('.insp-cat-btn[data-tag="lui-tree-view"]').click();
    const tree = page.locator('#insp-stage lui-tree-view');
    await expect(tree).toBeVisible();
    await page.locator('[data-schema-field="items.0.children.0.label"]').fill('main.ts');
    await expect(tree).toContainText('main.ts');

    // 6 & 7. Named slot text + declarative child component composition on Card
    await page.locator('.insp-cat-btn[data-tag="lui-card"]').click();
    const card = page.locator('#insp-stage lui-card');
    await expect(card).toBeVisible();
    await page.locator('[data-slot-text="header"]').fill('Deploy Summary');
    await expect(card.locator('[slot="header"]')).toHaveText('Deploy Summary');

    await page.locator('[data-slot-child-select="footer"]').selectOption('lui-button');
    await page.locator('[data-slot-add-child="footer"]').click();
    await expect(card.locator('lui-button[slot="footer"]')).toBeVisible();

    // 11. Export & Reconstruct declarative JSON configuration
    const exported = JSON.parse(await page.locator('#insp-export').inputValue());
    expect(exported.slots.header).toBe('Deploy Summary');
    expect(Array.isArray(exported.slots.footer)).toBe(true);
    expect(exported.slots.footer[0].tagName).toBe('lui-button');

    // Modify exported JSON and reconstruct live preview from scratch
    exported.slots.header = 'Reconstructed Header';
    await page.locator('#insp-export').fill(JSON.stringify(exported, null, 2));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-stage lui-card [slot="header"]')).toHaveText('Reconstructed Header');
    await expect(page.locator('#insp-stage lui-card lui-button[slot="footer"]')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Negative validation, insertion presets, incompatible slots, unauthorized external, and ephemeral runtimeState UI', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/examples/inspector/index.html');

    // Insertion presets: Tabs mounts 2 TabPanels, Select has 3 options, CycleButton has 3 states, Sidebar has 3 items
    await page.locator('.insp-cat-btn[data-tag="lui-tabs"]').click();
    await expect(page.locator('#insp-stage lui-tabs lui-tab-panel')).toHaveCount(2);
    // Tabs default slot does NOT allow text -> no text input rendered for default slot
    await expect(page.locator('[data-slot-text=""]')).toHaveCount(0);

    // Reject incompatible slot text on Tabs via JSON reconstruction without mutating existing preview
    await page.locator('#insp-export').fill(JSON.stringify({ tagName: 'lui-tabs', slots: { '': 'Invalid raw text' } }));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-import-err')).toContainText('slot-text-not-allowed');
    await expect(page.locator('#insp-stage lui-tabs lui-tab-panel')).toHaveCount(2);

    // Reject incompatible child element on Tabs (<lui-button>)
    await page.locator('#insp-export').fill(JSON.stringify({ tagName: 'lui-tabs', slots: { '': [{ tagName: 'lui-button' }] } }));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-import-err')).toContainText('slot-element-not-allowed');

    // Reject incorrect types, unknown props, DOM internals, readonly props, and duplicate uniqueItemKey
    await page.locator('#insp-export').fill(JSON.stringify({ tagName: 'lui-button', properties: { disabled: 'false', unknownKey: 1, innerHTML: '<b>x</b>' } }));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-import-err')).toContainText('invalid-type');
    await expect(page.locator('#insp-import-err')).toContainText('unknown-property');
    await expect(page.locator('#insp-import-err')).toContainText('forbidden-property');

    await page.locator('#insp-export').fill(JSON.stringify({ tagName: 'lui-sidebar', properties: { width: 320 } }));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-import-err')).toContainText('readonly-property');

    await page.locator('#insp-export').fill(JSON.stringify({
      tagName: 'lui-cycle-button',
      properties: {
        options: [
          { value: 'same', icon: 'sun', label: 'One' },
          { value: 'same', icon: 'moon', label: 'Two' },
        ],
      },
    }));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-import-err')).toContainText('duplicate-item-key');

    // Reject unauthorized external component on reconstruct
    await page.locator('#insp-load-ext').click();
    await expect(page.locator('#insp-auth-banner')).toBeVisible();
    await page.locator('#insp-export').fill(JSON.stringify({ tagName: 'acme-kpi-board', properties: { heading: 'Blocked' } }));
    await page.locator('#insp-reconstruct').click();
    await expect(page.locator('#insp-import-err')).toContainText('unauthorized-component');

    // Verify Select, CycleButton, and Sidebar presets
    await page.locator('.insp-cat-btn[data-tag="lui-select"]').click();
    const selectExport = JSON.parse(await page.locator('#insp-export').inputValue());
    expect(selectExport.properties.options).toHaveLength(3);

    await page.locator('.insp-cat-btn[data-tag="lui-sidebar"]').click();
    await expect(page.locator('#insp-stage lui-sidebar lui-sidebar-item')).toHaveCount(3);

    // Verify CycleButton preset + ephemeral runtimeState UI updates WITHOUT mutating exported declarative JSON
    await page.locator('.insp-cat-btn[data-tag="lui-cycle-button"]').click();
    const initialCycleExport = JSON.parse(await page.locator('#insp-export').inputValue());
    expect(initialCycleExport.properties.options).toHaveLength(3);
    expect(initialCycleExport.properties.value).toBe('auto');

    await page.locator('#insp-stage lui-cycle-button button').click();
    await expect(page.locator('[data-rt-prop="value"]')).toHaveText('light');
    // Declarative document config remains untouched ("auto") while runtimeState shows "light"
    const afterClickExport = JSON.parse(await page.locator('#insp-export').inputValue());
    expect(afterClickExport.properties.value).toBe('auto');

    // Verify TreeView lui-select maps payload.id -> runtimeState.selected
    await page.locator('.insp-cat-btn[data-tag="lui-tree-view"]').click();
    await page.locator('#insp-stage lui-tree-view').getByRole('treeitem', { name: 'README.md' }).click();
    await expect(page.locator('[data-rt-prop="selected"]')).toHaveText('readme');

    expect(errors).toEqual([]);
  });
});
