import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import './index.js';
import { registerIcon } from '../../foundations/icons/index.js';

afterEach(() => {
  document.querySelectorAll('lui-icon-picker').forEach((picker) => picker.remove());
});

describe('lui-icon-picker', () => {
  it('shows a paginated catalog, requests local previews and clears with a single event', async () => {
    const picker = document.createElement('lui-icon-picker');
    const changes: string[] = [];
    const previewRequests: string[][] = [];
    picker.addEventListener('lui-change', (event) => {
      changes.push((event as CustomEvent<{ value: string }>).detail.value);
    });
    picker.addEventListener('lui-preview-request', (event) => {
      const { names } = (event as CustomEvent<{ names: string[] }>).detail;
      previewRequests.push(names);
      for (const id of names) registerIcon(id, '<path d="M1 1h20" />');
    });
    picker.catalog = Array.from({ length: 30 }, (_, index) => ({
      id: `demo-icon-${index}`, name: `Demo Icon ${index}`, categories: [index < 25 ? 'layout' : 'files'],
      keywords: index === 29 ? ['abrir carpeta'] : [],
    }));
    document.body.append(picker);
    await picker.updateComplete;

    const root = picker.shadowRoot!;
    expect(root.querySelectorAll('[part="option"]')).toHaveLength(24);
    expect(previewRequests[0]).toHaveLength(24);
    const buttons = [...root.querySelectorAll('button')];
    buttons.find((button) => button.textContent?.trim() === 'Next')?.click();
    await picker.updateComplete;
    expect(root.querySelectorAll('[part="option"]')).toHaveLength(6);
    expect(previewRequests[1]).toHaveLength(6);

    const search = root.querySelector('input')!;
    search.value = 'abrir carpeta';
    search.dispatchEvent(new Event('input'));
    await picker.updateComplete;
    const match = root.querySelector<HTMLButtonElement>('[part="option"]')!;
    expect(match.textContent).toContain('Demo Icon 29');
    match.click();
    match.click();
    await picker.updateComplete;
    expect(root.querySelector('[part="selection"] output')?.textContent).toBe('Demo Icon 29');
    root.querySelector<HTMLButtonElement>('[part="selection"] button')?.click();
    await picker.updateComplete;
    expect(changes).toEqual(['demo-icon-29', '']);
    expect(picker.value).toBe('');
  });

  it('has labeled controls and accessible selection states', async () => {
    const picker = document.createElement('lui-icon-picker');
    picker.catalog = [{ id: 'check', name: 'Check', categories: ['Actions'] }];
    document.body.append(picker);
    await picker.updateComplete;
    const { violations } = await axe.run(picker);
    expect(violations.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
  });

  it('finds icons registered after setup and handles unknown values', async () => {
    const picker = document.createElement('lui-icon-picker');
    picker.value = 'unknown-test-icon';
    document.body.append(picker);
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('[part="selection"] output')?.textContent).toBe('unknown-test-icon');
    const search = picker.shadowRoot!.querySelector('input')!;
    search.value = 'late registered icon';
    search.dispatchEvent(new Event('input'));
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('[part="pagination"] output')?.textContent).toBe('No icons found');
    registerIcon('late-registered-icon', '<path d="M1 1h20" />');
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('[part="option"]')?.textContent).toContain('late-registered-icon');
  });
});
