import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '../../src/styles/lambdaui.css';
import '../../src/index.js';
import { registerIcon } from '../../src/foundations/icons/index.js';
import type { LuiButton } from '../../src/components/button/index.js';
import type { LuiInput } from '../../src/components/input/index.js';
import type { LuiCheckbox } from '../../src/components/checkbox/index.js';
import type { LuiSelect } from '../../src/components/select/index.js';
import type { LuiText } from '../../src/components/text/index.js';
import type { LuiIcon } from '../../src/components/icon/index.js';
import type { LuiSpinner } from '../../src/components/spinner/index.js';

let container: HTMLDivElement;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('lui-text', () => {
  it('renders semantic tag and supports alignment and truncation', async () => {
    container.innerHTML = `<lui-text as="strong" size="lg" align="end" truncate>Hello</lui-text>`;
    const el = container.querySelector('lui-text') as LuiText;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('strong')?.textContent).toBe('');
    expect(el.getAttribute('align')).toBe('end');
    expect(el.hasAttribute('truncate')).toBe(true);
  });
});

describe('lui-button', () => {
  it('preserves exact dimensions when toggling loading state and suppresses clicks', async () => {
    container.innerHTML = `<lui-button>Save changes</lui-button>`;
    const btn = container.querySelector('lui-button') as LuiButton;
    await btn.updateComplete;

    const before = btn.getBoundingClientRect();
    let clicks = 0;
    btn.addEventListener('click', () => {
      clicks += 1;
    });

    btn.shadowRoot?.querySelector('button')?.click();
    expect(clicks).toBe(1);

    btn.loading = true;
    await btn.updateComplete;
    const after = btn.getBoundingClientRect();
    expect(Math.abs(after.width - before.width)).toBeLessThan(0.5);
    expect(Math.abs(after.height - before.height)).toBeLessThan(0.5);

    btn.shadowRoot?.querySelector('button')?.click();
    expect(clicks).toBe(1);
  });

  it('submits enclosing form and respects event.preventDefault()', async () => {
    container.innerHTML = `
      <form id="f">
        <lui-input name="title" value="Demo" label="Title"></lui-input>
        <lui-button type="submit">Submit</lui-button>
      </form>
    `;
    const form = container.querySelector('form')!;
    const btn = container.querySelector('lui-button') as LuiButton;
    const input = container.querySelector('lui-input') as LuiInput;
    await Promise.all([btn.updateComplete, input.updateComplete]);

    let submittedData: Record<string, FormDataEntryValue> | null = null;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submittedData = Object.fromEntries(new FormData(form).entries());
    });

    // Cancel via click listener first
    const cancelOnce = (e: Event) => e.preventDefault();
    btn.addEventListener('click', cancelOnce, { once: true });
    btn.shadowRoot?.querySelector('button')?.click();
    await Promise.resolve();
    expect(submittedData).toBeNull();

    // Now allow submit
    btn.shadowRoot?.querySelector('button')?.click();
    await Promise.resolve();
    expect(submittedData).toEqual({ title: 'Demo' });
  });
});

describe('lui-input', () => {
  it('participates in FormData, constraint validation, reset, and fieldset[disabled]', async () => {
    container.innerHTML = `
      <form>
        <fieldset>
          <lui-input
            name="email"
            label="Email"
            default-value="init@example.com"
            clear-label="Limpiar"
            required-message="Campo obligatorio"
            required
            clearable
          ></lui-input>
        </fieldset>
      </form>
    `;
    const form = container.querySelector('form')!;
    const fieldset = container.querySelector('fieldset')!;
    const input = container.querySelector('lui-input') as LuiInput;
    await input.updateComplete;

    expect(new FormData(form).get('email')).toBe('init@example.com');
    expect(input.checkValidity()).toBe(true);

    // Clear button uses configurable clear-label
    const clearBtn = input.shadowRoot?.querySelector('.clear-btn') as HTMLButtonElement;
    expect(clearBtn.getAttribute('aria-label')).toBe('Limpiar');

    let cleared = false;
    input.addEventListener('lui-clear', () => {
      cleared = true;
    });
    clearBtn.click();
    await input.updateComplete;
    expect(cleared).toBe(true);
    expect(input.value).toBe('');
    expect(input.checkValidity()).toBe(false);
    expect(input.validationMessage).toBe('Campo obligatorio');

    // Reset restores default-value
    form.reset();
    await input.updateComplete;
    expect(input.value).toBe('init@example.com');
    expect(input.checkValidity()).toBe(true);

    // Fieldset disabled disables internal input without mutating host disabled attribute
    fieldset.disabled = true;
    await input.updateComplete;
    expect(input.hasAttribute('disabled')).toBe(false);
    expect(input.shadowRoot?.querySelector('input')?.disabled).toBe(true);

    fieldset.disabled = false;
    await input.updateComplete;
    expect(input.shadowRoot?.querySelector('input')?.disabled).toBe(false);
  });

  it('preserves focus and caret position across dynamic property updates', async () => {
    container.innerHTML = `<lui-input label="Name" value="hello"></lui-input>`;
    const el = container.querySelector('lui-input') as LuiInput;
    await el.updateComplete;
    const native = el.shadowRoot?.querySelector('input') as HTMLInputElement;
    native.focus();
    native.setSelectionRange(2, 2);

    el.placeholder = 'Updated placeholder…';
    el.clearLabel = 'Clear now';
    await el.updateComplete;

    expect(document.activeElement).toBe(el);
    expect(native.selectionStart).toBe(2);
  });
});

describe('lui-checkbox', () => {
  it('supports checked, indeterminate, keyboard toggle, and FormData', async () => {
    container.innerHTML = `
      <form>
        <lui-checkbox name="agree" value="yes" indeterminate>Agree</lui-checkbox>
      </form>
    `;
    const form = container.querySelector('form')!;
    const cb = container.querySelector('lui-checkbox') as LuiCheckbox;
    await cb.updateComplete;

    expect(new FormData(form).get('agree')).toBeNull();
    const native = cb.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(native.indeterminate).toBe(true);

    let lastDetail: { checked: boolean; value: string } | null = null;
    cb.addEventListener('lui-change', (e) => {
      lastDetail = (e as CustomEvent).detail;
    });

    native.click();
    await cb.updateComplete;
    expect(cb.checked).toBe(true);
    expect(cb.indeterminate).toBe(false);
    expect(lastDetail).toEqual({ checked: true, value: 'yes' });
    expect(new FormData(form).get('agree')).toBe('yes');
  });
});

describe('lui-select', () => {
  it('navigates with keyboard, skips disabled options, emits lui-change, and submits FormData', async () => {
    container.innerHTML = `
      <form>
        <lui-select name="country" label="Country" empty-message="Nada">
          <option value="es">Spain</option>
          <option value="fr" disabled>France</option>
          <option value="de">Germany</option>
        </lui-select>
      </form>
    `;
    const form = container.querySelector('form')!;
    const select = container.querySelector('lui-select') as LuiSelect;
    await select.updateComplete;

    const trigger = select.shadowRoot?.querySelector('.trigger') as HTMLButtonElement;
    trigger.focus();

    // Open with ArrowDown
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await select.updateComplete;
    expect(select.open).toBe(true);

    // Move to next enabled option (skips disabled 'fr', lands on 'de')
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await select.updateComplete;

    let selectedValue = '';
    select.addEventListener('lui-change', (e) => {
      selectedValue = (e as CustomEvent).detail.value;
    });

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await select.updateComplete;

    expect(select.open).toBe(false);
    expect(select.value).toBe('de');
    expect(selectedValue).toBe('de');
    expect(new FormData(form).get('country')).toBe('de');
  });

  it('closes on Escape and shows configurable empty message when no options exist', async () => {
    container.innerHTML = `<lui-select label="Empty" empty-message="Sin elementos"></lui-select>`;
    const select = container.querySelector('lui-select') as LuiSelect;
    await select.updateComplete;

    select.show();
    await select.updateComplete;
    expect(select.shadowRoot?.querySelector('.empty')?.textContent).toBe('Sin elementos');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await select.updateComplete;
    expect(select.open).toBe(false);
  });
});

describe('lui-icon & lui-spinner', () => {
  it('rejects unsafe SVG markup in registerIcon and renders accessible labels properly', async () => {
    expect(() => registerIcon('xss-1', '<script>alert(1)</script>')).toThrow();
    expect(() => registerIcon('xss-2', '<path d="M0 0" onload="alert(1)" />')).toThrow();
    expect(() => registerIcon('xss-3', '<foreignObject></foreignObject>')).toThrow();

    container.innerHTML = `
      <lui-icon name="check" label="Done"></lui-icon>
      <lui-icon name="check"></lui-icon>
      <lui-spinner label="Cargando…"></lui-spinner>
    `;
    const [labeledIcon, decorativeIcon] = Array.from(container.querySelectorAll('lui-icon')) as LuiIcon[];
    const spinner = container.querySelector('lui-spinner') as LuiSpinner;
    await Promise.all([labeledIcon!.updateComplete, decorativeIcon!.updateComplete, spinner.updateComplete]);

    expect(labeledIcon!.shadowRoot?.querySelector('svg')?.getAttribute('role')).toBe('img');
    expect(labeledIcon!.shadowRoot?.querySelector('svg')?.getAttribute('aria-label')).toBe('Done');
    expect(decorativeIcon!.shadowRoot?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(spinner.shadowRoot?.querySelector('svg')?.getAttribute('aria-label')).toBe('Cargando…');
  });
});

describe('Accessibility (axe-core)', () => {
  it('has zero critical or serious axe violations on a composed form', async () => {
    container.innerHTML = `
      <main>
        <lui-text as="p" size="lg" weight="semibold">Settings</lui-text>
        <lui-input label="Workspace name" value="SimpleLambda" clearable></lui-input>
        <lui-select label="Region" value="es">
          <option value="es">Spain</option>
          <option value="de">Germany</option>
        </lui-select>
        <lui-checkbox checked>Enable telemetry</lui-checkbox>
        <lui-button>Save settings</lui-button>
      </main>
    `;
    await Promise.all(
      Array.from(container.querySelectorAll('*')).map((el) =>
        'updateComplete' in el ? (el as LuiButton).updateComplete : Promise.resolve(),
      ),
    );
    const results = await axe.run(container);
    const severe = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
  });
});
