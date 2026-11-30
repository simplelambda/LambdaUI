import { css, html, nothing, svg } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset } from '../../core/index.js';

export type ChartType = 'bar' | 'line' | 'area' | 'donut';

export interface ChartPoint {
  label: string;
  value: number;
  color?: string;
}

const SERIES_COLORS = [
  'var(--lui-accent)',
  'var(--lui-info)',
  'var(--lui-success)',
  'var(--lui-warning)',
  'var(--lui-danger)',
];

export class LuiChart extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; min-width: 0; }
      .wrap { display: flex; flex-direction: column; gap: var(--lui-space-3); }
      svg {
        width: 100%;
        height: auto;
        display: block;
        font-family: var(--lui-font-sans);
      }
      .grid-line { stroke: var(--lui-border-subtle); stroke-width: 1; }
      .axis-label { fill: var(--lui-text-muted); font-size: 11px; }
      .bar, .slice, .dot {
        cursor: pointer;
        transition:
          opacity var(--lui-duration-feedback) var(--lui-ease-standard),
          height var(--lui-duration-overlay) var(--lui-ease-standard),
          y var(--lui-duration-overlay) var(--lui-ease-standard);
      }
      .bar:hover, .slice:hover, .dot:hover { opacity: 0.82; }
      .empty {
        padding: var(--lui-space-8);
        text-align: center;
        color: var(--lui-text-muted);
        font-size: var(--lui-text-sm);
        border: 1px dashed var(--lui-border);
        border-radius: var(--lui-radius-md);
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: var(--lui-space-3);
        font-size: var(--lui-text-xs);
        color: var(--lui-text-secondary);
      }
      .legend-item { display: inline-flex; align-items: center; gap: var(--lui-space-1-5); font-variant-numeric: tabular-nums; }
      .swatch { width: 0.625rem; height: 0.625rem; border-radius: var(--lui-radius-xs); flex-shrink: 0; }
    `,
  ];

  @property({ type: String, reflect: true }) type: ChartType = 'bar';
  @property({ type: Array }) data: ChartPoint[] = [];
  @property({ type: String, reflect: true }) label = 'Chart';
  @property({ type: String, attribute: 'empty-message' }) emptyMessage = 'No chart data';
  @property({ type: Boolean, reflect: true, attribute: 'show-legend' }) showLegend = false;

  private colorFor(point: ChartPoint, idx: number): string {
    return point.color ?? SERIES_COLORS[idx % SERIES_COLORS.length]!;
  }

  private safeValue(v: number): number {
    return typeof v === 'number' && Number.isFinite(v) ? v : 0;
  }

  private renderCartesian() {
    const W = 480;
    const H = 200;
    const padL = 42;
    const padR = 16;
    const padT = 14;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const vals = this.data.map((d) => this.safeValue(d.value));
    const minVal = Math.min(0, ...vals);
    const maxVal = Math.max(0, ...vals);
    const span = maxVal - minVal || 1;
    const yFor = (val: number) => padT + plotH - ((val - minVal) / span) * plotH;
    const zeroY = yFor(0);

    const gridYs = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const val = minVal + span * t;
      return { y: yFor(val), val: Math.round(val) };
    });

    const coords = this.data.map((d, i) => {
      const v = this.safeValue(d.value);
      const step = plotW / Math.max(this.data.length, 1);
      const x =
        this.type === 'bar'
          ? padL + i * step + step * 0.5
          : padL + (this.data.length === 1 ? plotW / 2 : (i / (this.data.length - 1)) * plotW);
      const y = yFor(v);
      return { x, y, step, d, v, i };
    });

    const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1]!.x} ${zeroY} L ${coords[0]!.x} ${zeroY} Z`
        : '';

    return html`
      <svg part="svg" viewBox="0 0 ${W} ${H}" role="img" aria-label=${this.label}>
        ${gridYs.map(
          (g) => svg`
            <line class="grid-line" x1=${padL} y1=${g.y} x2=${W - padR} y2=${g.y} />
            <text class="axis-label" x=${padL - 6} y=${g.y + 4} text-anchor="end">${g.val}</text>
          `,
        )}
        ${this.type === 'bar'
          ? coords.map((c) => {
              const barW = Math.max(10, c.step * 0.58);
              const topY = Math.min(c.y, zeroY);
              const barH = Math.abs(zeroY - c.y);
              return svg`
                <rect
                  class="bar"
                  tabindex="0"
                  role="button"
                  aria-label="${c.d.label}: ${c.v}"
                  x=${c.x - barW / 2}
                  y=${topY}
                  width=${barW}
                  height=${Math.max(1, barH)}
                  rx="4"
                  fill=${this.colorFor(c.d, c.i)}
                  @click=${() => this.emit('lui-point-select', { point: c.d, index: c.i })}
                  @keydown=${(e: KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      this.emit('lui-point-select', { point: c.d, index: c.i });
                    }
                  }}
                ><title>${c.d.label}: ${c.v}</title></rect>
              `;
            })
          : svg`
              ${this.type === 'area' ? svg`<path d=${areaPath} fill="var(--lui-accent)" opacity="0.16" />` : nothing}
              <path d=${linePath} fill="none" stroke="var(--lui-accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
              ${coords.map(
                (c) => svg`
                  <circle
                    class="dot"
                    cx=${c.x}
                    cy=${c.y}
                    r="4"
                    fill="var(--lui-surface)"
                    stroke="var(--lui-accent)"
                    stroke-width="2"
                    @click=${() => this.emit('lui-point-select', { point: c.d, index: c.i })}
                  ><title>${c.d.label}: ${c.d.value}</title></circle>
                `,
              )}
            `}
        ${coords.map(
          (c) => svg`<text class="axis-label" x=${c.x} y=${H - 8} text-anchor="middle">${c.d.label}</text>`,
        )}
      </svg>
    `;
  }

  private renderDonut() {
    const total = this.data.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;
    const r = 64;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    return html`
      <svg part="svg" viewBox="0 0 200 180" style="max-width: 14rem; margin-inline: auto;" role="img" aria-label=${this.label}>
        ${this.data.map((d, i) => {
          const frac = Math.max(0, d.value) / total;
          const dash = frac * circ;
          const dashOffset = -offset;
          offset += dash;
          return svg`
            <circle
              class="slice"
              cx="100"
              cy="90"
              r=${r}
              fill="none"
              stroke=${this.colorFor(d, i)}
              stroke-width="22"
              stroke-dasharray="${dash} ${circ - dash}"
              stroke-dashoffset=${dashOffset}
              transform="rotate(-90 100 90)"
              @click=${() => this.emit('lui-point-select', { point: d, index: i })}
            ><title>${d.label}: ${d.value}</title></circle>
          `;
        })}
      </svg>
    `;
  }

  override render() {
    if (!Array.isArray(this.data) || this.data.length === 0) {
      return html`<div class="empty">${this.emptyMessage}</div>`;
    }
    return html`
      <div class="wrap">
        ${this.type === 'donut' ? this.renderDonut() : this.renderCartesian()}
        ${this.showLegend
          ? html`
              <div class="legend">
                ${this.data.map(
                  (d, i) => html`
                    <span class="legend-item">
                      <span class="swatch" style=${`background:${this.colorFor(d, i)}`}></span>
                      <span>${d.label}: ${d.value}</span>
                    </span>
                  `,
                )}
              </div>
            `
          : nothing}
      </div>
    `;
  }
}

registerElement('lui-chart', LuiChart);
declare global { interface HTMLElementTagNameMap { 'lui-chart': LuiChart; } }
