/**
 * Completely external third-party Web Component (`<acme-kpi-board>`).
 * Uses exclusively safe DOM construction (`createElement` + `textContent`) —
 * zero `innerHTML` with dynamic data.
 *
 * Demonstrates: string, boolean, enum, number with range, array of objects,
 * nested objects + nested arrays (`sections`), optional fields, readonly
 * observable getter (`metricCount`), typed custom event, default & named slots,
 * and a customizable component CSS token (`--acme-card-accent`).
 */
const SHEET_TEXT = `
  :host {
    display: block;
    font-family: var(--lui-font-sans, system-ui, sans-serif);
    color: var(--lui-text-primary, #111);
  }
  .card {
    border: 1px solid var(--lui-border, #d4d4d8);
    border-top: 3px solid var(--acme-card-accent, #6366f1);
    border-radius: var(--lui-radius-lg, 10px);
    background: var(--lui-surface, #fff);
    padding: 1.25rem;
  }
  :host([compact]) .card { padding: 0.75rem; }
  .head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem; }
  .title { font-weight: 600; font-size: 1rem; margin: 0; }
  .head-right { display: inline-flex; align-items: center; gap: 0.5rem; }
  .pill { display: inline-flex; align-items: center; gap: 0.375rem; font-size: 0.75rem; text-transform: capitalize; }
  .dot { width: 8px; height: 8px; border-radius: 9999px; background: #16a34a; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr)); gap: 0.5rem; }
  .tile {
    all: unset;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0.625rem;
    border: 1px solid var(--lui-border-subtle, #e4e4e7);
    border-radius: 6px;
    cursor: pointer;
  }
  .tile:hover { background: var(--lui-surface-hover, #f4f4f5); }
  .lbl { font-size: 0.75rem; color: var(--lui-text-muted, #71717a); }
  .val { font-size: 1.125rem; font-weight: 600; font-variant-numeric: tabular-nums; }
  .sections { margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; }
  .sec {
    padding: 0.5rem 0.625rem;
    border-radius: 6px;
    background: var(--lui-surface-subtle, #f4f4f5);
    font-size: 0.75rem;
  }
  .sec-title { font-weight: 600; }
  .tags { display: inline-flex; gap: 0.25rem; flex-wrap: wrap; margin-left: 0.5rem; }
  .tag {
    padding: 1px 6px;
    border-radius: 9999px;
    background: var(--lui-surface, #fff);
    border: 1px solid var(--lui-border, #d4d4d8);
    font-size: 11px;
  }
  .foot { margin-top: 0.75rem; font-size: 0.75rem; color: var(--lui-text-muted, #71717a); }
`;

const STATUS_COLORS = {
  healthy: '#16a34a',
  warning: '#d97706',
  critical: '#dc2626',
};

export class AcmeKpiBoard extends HTMLElement {
  static get observedAttributes() {
    return ['heading', 'compact', 'status', 'refresh-seconds'];
  }

  constructor() {
    super();
    this._heading = 'Service Health';
    this._compact = false;
    this._status = 'healthy';
    this._refreshSeconds = 30;
    this._metrics = [
      { id: 'rps', label: 'Requests/s', value: 1420, trend: '+6%' },
      { id: 'err', label: 'Error rate', value: 0.04, trend: '-0.01%' },
    ];
    this._sections = [
      {
        id: 'edge',
        title: 'Edge Nodes',
        threshold: { warn: 80, critical: 95 },
        tags: ['eu-west', 'us-east'],
      },
    ];

    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = SHEET_TEXT;
    root.appendChild(style);

    const card = document.createElement('div');
    card.setAttribute('part', 'base');
    card.className = 'card';

    const head = document.createElement('div');
    head.className = 'head';
    this._titleEl = document.createElement('h3');
    this._titleEl.className = 'title';
    head.appendChild(this._titleEl);

    const headRight = document.createElement('div');
    headRight.className = 'head-right';
    const pill = document.createElement('span');
    pill.className = 'pill';
    this._dotEl = document.createElement('span');
    this._dotEl.className = 'dot';
    this._statusEl = document.createElement('span');
    pill.append(this._dotEl, this._statusEl);

    const headerActionsSlot = document.createElement('slot');
    headerActionsSlot.name = 'header-actions';
    headRight.append(pill, headerActionsSlot);
    head.appendChild(headRight);

    this._gridEl = document.createElement('div');
    this._gridEl.className = 'grid';

    this._sectionsEl = document.createElement('div');
    this._sectionsEl.className = 'sections';

    const foot = document.createElement('div');
    foot.className = 'foot';
    foot.appendChild(document.createElement('slot'));

    card.append(head, this._gridEl, this._sectionsEl, foot);
    root.appendChild(card);

    this.render();
  }

  get heading() { return this._heading; }
  set heading(v) { this._heading = String(v ?? ''); this.render(); }

  get compact() { return this._compact; }
  set compact(v) {
    this._compact = Boolean(v);
    this.toggleAttribute('compact', this._compact);
    this.render();
  }

  get status() { return this._status; }
  set status(v) { this._status = String(v || 'healthy'); this.render(); }

  get refreshSeconds() { return this._refreshSeconds; }
  set refreshSeconds(v) { this._refreshSeconds = Number(v) || 30; this.render(); }

  get metrics() { return this._metrics; }
  set metrics(v) { this._metrics = Array.isArray(v) ? v : []; this.render(); }

  get sections() { return this._sections; }
  set sections(v) { this._sections = Array.isArray(v) ? v : []; this.render(); }

  /** Read-only observable getter */
  get metricCount() {
    return this._metrics.length;
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'heading') this._heading = newVal ?? '';
    else if (name === 'compact') this._compact = newVal !== null;
    else if (name === 'status') this._status = newVal || 'healthy';
    else if (name === 'refresh-seconds') this._refreshSeconds = Number(newVal) || 30;
    this.render();
  }

  render() {
    if (!this._titleEl) return;
    this._titleEl.textContent = this._heading;
    this._dotEl.style.background = STATUS_COLORS[this._status] || STATUS_COLORS.healthy;
    this._statusEl.textContent = `${this._status} · ${this._refreshSeconds}s`;

    this._gridEl.replaceChildren();
    for (const m of this._metrics) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';

      const lbl = document.createElement('span');
      lbl.className = 'lbl';
      lbl.textContent = String(m.label ?? m.id ?? '');

      const val = document.createElement('span');
      val.className = 'val';
      val.textContent = String(m.value ?? 0);

      btn.append(lbl, val);
      if (m.trend !== undefined && m.trend !== '') {
        const trend = document.createElement('span');
        trend.className = 'lbl';
        trend.textContent = String(m.trend);
        btn.appendChild(trend);
      }

      btn.addEventListener('click', () => {
        this.dispatchEvent(
          new CustomEvent('acme-metric-click', {
            detail: { id: String(m.id ?? ''), label: String(m.label ?? ''), value: Number(m.value ?? 0) },
            bubbles: true,
            composed: true,
          }),
        );
      });
      this._gridEl.appendChild(btn);
    }

    this._sectionsEl.replaceChildren();
    for (const s of this._sections) {
      const row = document.createElement('div');
      row.className = 'sec';

      const t = document.createElement('span');
      t.className = 'sec-title';
      t.textContent = `${s.title ?? s.id ?? ''} (warn ${s.threshold?.warn ?? 0} / crit ${s.threshold?.critical ?? 0})`;
      row.appendChild(t);

      if (Array.isArray(s.tags) && s.tags.length > 0) {
        const tagsWrap = document.createElement('span');
        tagsWrap.className = 'tags';
        for (const tag of s.tags) {
          const chip = document.createElement('span');
          chip.className = 'tag';
          chip.textContent = String(tag);
          tagsWrap.appendChild(chip);
        }
        row.appendChild(tagsWrap);
      }

      if (s.note) {
        const note = document.createElement('div');
        note.className = 'lbl';
        note.textContent = String(s.note);
        row.appendChild(note);
      }
      this._sectionsEl.appendChild(row);
    }
  }
}

if (!customElements.get('acme-kpi-board')) {
  customElements.define('acme-kpi-board', AcmeKpiBoard);
}
