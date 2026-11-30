import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '../../src/styles/lambdaui.css';
import '../../src/index.js';
import type { LuiHeading } from '../../src/components/heading/index.js';
import type { LuiTextarea } from '../../src/components/textarea/index.js';
import type { LuiSwitch } from '../../src/components/switch/index.js';
import type { LuiRadioGroup } from '../../src/components/radio-group/index.js';
import type { LuiToggleButton } from '../../src/components/toggle-button/index.js';
import type { LuiTag } from '../../src/components/tag/index.js';
import type { LuiProgressBar } from '../../src/components/progress-bar/index.js';

let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('Priority 1 Fundamental Components', () => {
  it('lui-heading decouples semantic level from visual size', async () => {
    container.innerHTML = `<lui-heading level="3" size="3xl">Title</lui-heading>`;
    const el = container.querySelector('lui-heading') as LuiHeading;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('h3')).not.toBeNull();
    expect(el.getAttribute('size')).toBe('3xl');
  });

  it('lui-textarea participates in FormData, validation, and reset', async () => {
    container.innerHTML = `
      <form>
        <lui-textarea name="bio" label="Bio" default-value="Initial" required></lui-textarea>
      </form>
    `;
    const form = container.querySelector('form')!;
    const ta = container.querySelector('lui-textarea') as LuiTextarea;
    await ta.updateComplete;
    expect(new FormData(form).get('bio')).toBe('Initial');

    ta.value = '';
    await ta.updateComplete;
    expect(ta.checkValidity()).toBe(false);

    form.reset();
    await ta.updateComplete;
    expect(ta.value).toBe('Initial');
    expect(ta.checkValidity()).toBe(true);
  });

  it('lui-switch toggles role="switch" and emits lui-change', async () => {
    container.innerHTML = `<lui-switch name="dark" value="on">Dark mode</lui-switch>`;
    const sw = container.querySelector('lui-switch') as LuiSwitch;
    await sw.updateComplete;
    const input = sw.shadowRoot?.querySelector('input');
    expect(input).not.toBeNull();
    expect(input?.getAttribute('role')).toBe('switch');

    let changed = false;
    sw.addEventListener('lui-change', () => {
      changed = true;
    });
    input?.click();
    await sw.updateComplete;
    expect(sw.checked).toBe(true);
    expect(changed).toBe(true);
  });

  it('lui-radio-group supports arrow-key navigation, skipping disabled radios, and FormData', async () => {
    container.innerHTML = `
      <form>
        <lui-radio-group name="tier" label="Tier" value="free">
          <lui-radio value="free">Free</lui-radio>
          <lui-radio value="mid" disabled>Mid</lui-radio>
          <lui-radio value="pro">Pro</lui-radio>
        </lui-radio-group>
      </form>
    `;
    const form = container.querySelector('form')!;
    const rg = container.querySelector('lui-radio-group') as LuiRadioGroup;
    await rg.updateComplete;
    expect(new FormData(form).get('tier')).toBe('free');

    let emitted = '';
    rg.addEventListener('lui-change', (e) => {
      emitted = (e as CustomEvent<{ value: string }>).detail.value;
    });

    rg.shadowRoot?.querySelector('.group')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    await rg.updateComplete;
    expect(rg.value).toBe('pro');
    expect(emitted).toBe('pro');
    expect(new FormData(form).get('tier')).toBe('pro');
  });

  it('lui-toggle-button toggles aria-pressed and lui-tag emits lui-remove', async () => {
    container.innerHTML = `
      <lui-toggle-button>Pin</lui-toggle-button>
      <lui-tag removable remove-label="Remove item">Alpha</lui-tag>
      <lui-progress-bar value="45" max="100" label="Build"></lui-progress-bar>
    `;
    const tb = container.querySelector('lui-toggle-button') as LuiToggleButton;
    const tag = container.querySelector('lui-tag') as LuiTag;
    const pb = container.querySelector('lui-progress-bar') as LuiProgressBar;
    await Promise.all([tb.updateComplete, tag.updateComplete, pb.updateComplete]);

    tb.shadowRoot?.querySelector('button')?.click();
    await tb.updateComplete;
    expect(tb.pressed).toBe(true);
    expect(tb.shadowRoot?.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');

    let removed = false;
    tag.addEventListener('lui-remove', () => {
      removed = true;
    });
    tag.shadowRoot?.querySelector('button')?.click();
    expect(removed).toBe(true);

    expect(pb.shadowRoot?.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('45');
  });

  it('passes axe-core with zero critical or serious violations across Priority 1 components', async () => {
    container.innerHTML = `
      <main>
        <lui-heading level="1" size="2xl">Preferences</lui-heading>
        <lui-label for="bio-field">Bio</lui-label>
        <lui-textarea id="bio-field" label="Bio"></lui-textarea>
        <lui-switch checked>Notifications</lui-switch>
        <lui-radio-group label="Theme" value="a">
          <lui-radio value="a">Light</lui-radio>
          <lui-radio value="b">Dark</lui-radio>
        </lui-radio-group>
        <lui-checkbox-group label="Channels">
          <lui-checkbox checked>Email</lui-checkbox>
        </lui-checkbox-group>
        <lui-icon-button icon="settings" label="Open settings"></lui-icon-button>
        <lui-toggle-button pressed>Compact</lui-toggle-button>
        <lui-badge tone="success">Ready</lui-badge>
        <lui-tag removable>Stable</lui-tag>
        <lui-progress-bar value="60" label="Sync"></lui-progress-bar>
        <lui-divider></lui-divider>
        <lui-link href="#help">Help</lui-link>
      </main>
    `;
    await Promise.all(
      Array.from(container.querySelectorAll('*')).map((el) =>
        'updateComplete' in el ? (el as LuiHeading).updateComplete : Promise.resolve(),
      ),
    );
    const results = await axe.run(container);
    const severe = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
  });
});
