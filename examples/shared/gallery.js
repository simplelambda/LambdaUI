import pkg from '../../package.json' with { type: 'json' };
import {
  applyAccent,
  clearAccent,
  setDensity,
  setTheme,
} from '../../src/foundations/tokens/theme-utils.ts';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { label: 'Gallery Home', href: '/examples/index.html' },
      { label: 'Manifest Inspector', href: '/examples/inspector/index.html' },
    ],
  },
  {
    title: 'Foundations',
    items: [
      { label: 'Themes, Colors & Density', href: '/examples/foundations/themes.html' },
    ],
  },
  {
    title: 'Basic Components',
    items: [
      { label: 'Text', href: '/examples/components/text.html' },
      { label: 'Heading', href: '/examples/components/heading.html' },
      { label: 'Label', href: '/examples/components/label.html' },
      { label: 'Link', href: '/examples/components/link.html' },
      { label: 'Button', href: '/examples/components/button.html' },
      { label: 'IconButton', href: '/examples/components/icon-button.html' },
      { label: 'ToggleButton', href: '/examples/components/toggle-button.html' },
      { label: 'CycleButton', href: '/examples/components/cycle-button.html' },
      { label: 'Input', href: '/examples/components/input.html' },
      { label: 'Textarea', href: '/examples/components/textarea.html' },
      { label: 'Checkbox', href: '/examples/components/checkbox.html' },
      { label: 'CheckboxGroup', href: '/examples/components/checkbox-group.html' },
      { label: 'Radio & RadioGroup', href: '/examples/components/radio-group.html' },
      { label: 'Switch', href: '/examples/components/switch.html' },
      { label: 'Select', href: '/examples/components/select.html' },
      { label: 'Badge', href: '/examples/components/badge.html' },
      { label: 'Tag', href: '/examples/components/tag.html' },
      { label: 'ProgressBar', href: '/examples/components/progress-bar.html' },
      { label: 'Skeleton', href: '/examples/components/skeleton.html' },
      { label: 'Divider', href: '/examples/components/divider.html' },
      { label: 'Icon', href: '/examples/components/icon.html' },
      { label: 'Icon Picker', href: '/examples/components/icon-picker.html' },
      { label: 'Spinner', href: '/examples/components/spinner.html' },
    ],
  },
  {
    title: 'Advanced Components',
    items: [
      { label: 'Layout Primitives', href: '/examples/components/layout-primitives.html' },
      { label: 'Overlays, Dialog & Cards', href: '/examples/components/overlays-and-feedback.html' },
      { label: 'DataTable, Chart & Menus', href: '/examples/components/advanced-data.html' },
    ],
  },
  {
    title: 'Composites & Layouts',
    items: [
      { label: 'Toolbar Compositions', href: '/examples/components/toolbar.html' },
      { label: 'Focused Preview', href: '/examples/compositions/focused-preview.html' },
      { label: 'AppShell & Sidebar Workspace', href: '/examples/compositions/app-shell.html' },
      { label: 'SplitPane, MasterDetail & Inputs', href: '/examples/compositions/split-pane-and-master-detail.html' },
      { label: 'Basic HTML Form', href: '/examples/compositions/basic-form.html' },
    ],
  },
  {
    title: 'Page Templates',
    items: [
      { label: 'Dashboard', href: '/templates/pages/dashboard.html' },
      { label: 'Analytics & Telemetry', href: '/templates/pages/analytics-dashboard.html' },
      { label: 'Data Management', href: '/templates/pages/data-management.html' },
      { label: 'Search & Filters', href: '/templates/pages/search.html' },
      { label: 'Record Detail', href: '/templates/pages/detail.html' },
      { label: 'Settings', href: '/templates/pages/settings.html' },
      { label: 'Categorized Settings', href: '/templates/pages/settings-advanced.html' },
      { label: 'Project Wizard', href: '/templates/pages/wizard.html' },
      { label: 'Questionnaire & Survey', href: '/templates/pages/questionnaire.html' },
      { label: 'Authentication', href: '/templates/pages/auth.html' },
      { label: 'Workspace', href: '/templates/pages/workspace.html' },
    ],
  },
  {
    title: 'Dialog Templates',
    items: [
      { label: 'Dialog Catalog', href: '/templates/dialogs/dialogs.html' },
    ],
  },
  {
    title: 'Application Templates',
    items: [
      { label: 'Management Application', href: '/templates/applications/management-app.html' },
      { label: 'Technical Workbench', href: '/templates/applications/technical-workbench.html' },
    ],
  },
  {
    title: 'Integrations',
    items: [
      { label: 'External Component', href: '/examples/external-component/index.html' },
      { label: 'Vanilla Bundle', href: '/examples/integrations/vanilla/index.html' },
      { label: 'React 19', href: '/examples/integrations/react/index.html' },
      { label: 'Vue 3', href: '/examples/integrations/vue/index.html' },
    ],
  },
];

function resolveNavHref(href) {
  // Compute relative path from current page so navigation works identically
  // under Vite (/examples/...), static HTTP subpaths, and file:// standalone!
  const p = window.location.pathname.replace(/\\/g, '/');
  const inSubdir = /\/(foundations|components|compositions|integrations|external-component)\//.test(p);
  const isTemplate = href.startsWith('/templates/');
  if (window.location.protocol === 'file:' || !p.includes('/examples/')) {
    const rel = isTemplate ? href.replace(/^\//, '') : href.replace(/^\/examples\//, '');
    return (inSubdir ? '../' : './') + rel;
  }
  return href;
}

export function initGallery() {
  const params = new URLSearchParams(window.location.search);
  const stored = (key, fallback) => {
    try {
      return params.get(key) || window.sessionStorage.getItem(`lui-gallery:${key}`) || fallback;
    } catch {
      return params.get(key) || fallback;
    }
  };
  const savePref = (key, val) => {
    try {
      if (val) window.sessionStorage.setItem(`lui-gallery:${key}`, val);
      else window.sessionStorage.removeItem(`lui-gallery:${key}`);
    } catch {
      // sessionStorage may be unavailable in restricted file:// contexts
    }
  };

  const initialTheme = stored('theme', 'light');
  const initialDensity = stored('density', 'comfortable');
  const initialDir = stored('dir', 'ltr');
  const initialMotion = stored('motion', '');
  const initialAccent = stored('accent', '');

  setTheme(initialTheme);
  setDensity(initialDensity);
  document.documentElement.dir = initialDir;
  if (initialMotion) {
    document.documentElement.setAttribute('data-lui-motion', initialMotion);
  } else {
    document.documentElement.removeAttribute('data-lui-motion');
  }
  if (initialAccent) {
    applyAccent(initialAccent);
  }

  const navHost = document.getElementById('gallery-nav');
  if (navHost) {
    const currentPath = window.location.pathname.replace(/\\/g, '/');
    const isBuiltDist = window.location.protocol === 'file:' || !currentPath.includes('/examples/');
    navHost.innerHTML = `
      <a class="gallery-brand" href="${resolveNavHref('/examples/index.html')}">
        <span>LambdaUI</span>
        <span class="gallery-version">v${pkg.version}</span>
      </a>
      ${NAV_GROUPS.map((group) => {
        const items = isBuiltDist
          ? group.items.filter(
              (i) =>
                !i.href.includes('/integrations/') &&
                !i.href.includes('/external-component/') &&
                !i.href.includes('/inspector/'),
            )
          : group.items;
        if (items.length === 0) return '';
        return `
          <div class="gallery-nav-group">
            <div class="gallery-nav-title">${group.title}</div>
            ${items
              .map((item) => {
                const targetSuffix = item.href.replace(/^\/examples\//, '/');
                const isCurrent = currentPath.endsWith(targetSuffix);
                return `<a href="${resolveNavHref(item.href)}" ${isCurrent ? 'aria-current="page"' : ''}>${item.label}</a>`;
              })
              .join('')}
          </div>
        `;
      }).join('')}
    `;
    try {
      const savedScroll = Number(window.sessionStorage.getItem('lui-gallery:nav-scroll') || '0');
      if (savedScroll > 0) navHost.scrollTop = savedScroll;
      navHost.addEventListener(
        'scroll',
        () => {
          try {
            window.sessionStorage.setItem('lui-gallery:nav-scroll', String(navHost.scrollTop));
          } catch {
            // ignore
          }
        },
        { passive: true },
      );
    } catch {
      // ignore in restricted file:// contexts
    }
  }

  const toolbarHost = document.getElementById('gallery-toolbar');
  if (toolbarHost) {
    toolbarHost.innerHTML = `
      <label class="toolbar-control">
        Theme
        <select id="ctrl-theme" aria-label="Theme">
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="oled">OLED</option>
          <option value="custom">Custom (Warm Slate)</option>
          <option value="system">System</option>
        </select>
      </label>
      <label class="toolbar-control">
        Density
        <select id="ctrl-density" aria-label="Density">
          <option value="compact">Compact</option>
          <option value="comfortable">Comfortable</option>
          <option value="spacious">Spacious</option>
        </select>
      </label>
      <label class="toolbar-control">
        Direction
        <select id="ctrl-dir" aria-label="Text direction">
          <option value="ltr">LTR</option>
          <option value="rtl">RTL</option>
        </select>
      </label>
      <label class="toolbar-control">
        Motion
        <select id="ctrl-motion" aria-label="Motion preference">
          <option value="">Default</option>
          <option value="reduced">Reduced</option>
          <option value="none">None</option>
        </select>
      </label>
      <label class="toolbar-control">
        Accent
        <input id="ctrl-accent" type="color" value="${initialAccent || '#0d7680'}" aria-label="Custom accent color" />
      </label>
      <button id="ctrl-accent-reset" class="toolbar-reset" type="button">Reset accent</button>
    `;

    const themeSel = toolbarHost.querySelector('#ctrl-theme');
    const densitySel = toolbarHost.querySelector('#ctrl-density');
    const dirSel = toolbarHost.querySelector('#ctrl-dir');
    const motionSel = toolbarHost.querySelector('#ctrl-motion');
    const accentInput = toolbarHost.querySelector('#ctrl-accent');
    const accentReset = toolbarHost.querySelector('#ctrl-accent-reset');

    themeSel.value = initialTheme;
    densitySel.value = initialDensity;
    dirSel.value = initialDir;
    motionSel.value = initialMotion;
    if (initialAccent) accentInput.dataset.custom = 'true';

    motionSel.addEventListener('change', () => {
      if (motionSel.value) {
        document.documentElement.setAttribute('data-lui-motion', motionSel.value);
      } else {
        document.documentElement.removeAttribute('data-lui-motion');
      }
      savePref('motion', motionSel.value);
    });

    themeSel.addEventListener('change', () => {
      setTheme(themeSel.value);
      savePref('theme', themeSel.value);
      if (accentInput.dataset.custom === 'true') {
        applyAccent(accentInput.value);
      }
    });
    densitySel.addEventListener('change', () => {
      setDensity(densitySel.value);
      savePref('density', densitySel.value);
    });
    dirSel.addEventListener('change', () => {
      document.documentElement.dir = dirSel.value;
      savePref('dir', dirSel.value);
    });
    accentInput.addEventListener('input', () => {
      accentInput.dataset.custom = 'true';
      applyAccent(accentInput.value);
      savePref('accent', accentInput.value);
    });
    accentReset.addEventListener('click', () => {
      delete accentInput.dataset.custom;
      clearAccent();
      savePref('accent', '');
    });
  }
}

export function appendEventLog(logEl, eventName, detail) {
  if (!logEl) return;
  const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
  const payload = detail === undefined ? '' : ` ${JSON.stringify(detail)}`;
  const line = `[${time}] ${eventName}${payload}`;
  logEl.textContent = logEl.textContent ? `${line}\n${logEl.textContent}` : line;
}

initGallery();
