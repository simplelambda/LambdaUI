import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { LuiElement, registerElement, baseReset, focusRingMixin } from '../../core/index.js';
import '../icon/lui-icon.js';

export interface TreeNode {
  id: string;
  label: string;
  icon?: string;
  children?: TreeNode[];
}

export class LuiTreeView extends LuiElement {
  static override styles = [
    baseReset,
    css`
      :host { display: block; width: 100%; }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      ul ul {
        padding-inline-start: var(--lui-space-4);
      }
      .row {
        display: flex;
        align-items: center;
        gap: var(--lui-space-1-5);
        width: 100%;
        padding: var(--lui-space-1-5) var(--lui-space-2);
        border: 0;
        border-radius: var(--lui-radius-sm);
        background: transparent;
        color: var(--lui-text-secondary);
        font: inherit;
        font-size: var(--lui-text-sm);
        text-align: start;
        cursor: pointer;
        transition:
          background-color var(--lui-duration-feedback) var(--lui-ease-standard),
          color var(--lui-duration-feedback) var(--lui-ease-standard);
      }
      .row:hover {
        background: var(--lui-surface-hover);
        color: var(--lui-text-primary);
      }
      .row[data-selected] {
        background: var(--lui-accent-subtle);
        color: var(--lui-accent-text);
        font-weight: var(--lui-font-weight-medium);
      }
      .row:focus-visible { ${focusRingMixin} }
      .chev {
        width: 1rem;
        height: 1rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--lui-text-muted);
        transition: transform var(--lui-duration-fast) var(--lui-ease-standard);
      }
      .chev[data-open] { transform: rotate(90deg); }
      .node-label {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  @property({ type: Array }) items: TreeNode[] = [];
  @property({ type: String, reflect: true }) selected = '';
  @property({ type: Array }) expandedIds: string[] = [];
  @property({ type: String, reflect: true }) label = 'Tree';

  private isExpanded(id: string): boolean {
    return this.expandedIds.includes(id);
  }

  private toggleNode(node: TreeNode): void {
    const open = this.isExpanded(node.id);
    this.expandedIds = open
      ? this.expandedIds.filter((x) => x !== node.id)
      : [...this.expandedIds, node.id];
    this.emit('lui-toggle', { id: node.id, expanded: !open });
  }

  private selectNode(node: TreeNode): void {
    this.selected = node.id;
    this.emit('lui-select', { id: node.id, node });
  }

  private renderNodes(nodes: TreeNode[]): unknown {
    return html`
      <ul role="group">
        ${nodes.map((node) => {
          const hasChildren = Boolean(node.children && node.children.length > 0);
          const expanded = hasChildren && this.isExpanded(node.id);
          const isSelected = this.selected === node.id;
          return html`
            <li role="treeitem" aria-expanded=${hasChildren ? (expanded ? 'true' : 'false') : nothing} aria-selected=${isSelected ? 'true' : 'false'}>
              <button
                part="item"
                type="button"
                class="row"
                ?data-selected=${isSelected}
                @click=${() => {
                  if (hasChildren) this.toggleNode(node);
                  this.selectNode(node);
                }}
              >
                <span class="chev" ?data-open=${expanded} aria-hidden="true">
                  ${hasChildren ? html`<lui-icon name="chevron-right" size="xs"></lui-icon>` : nothing}
                </span>
                ${node.icon ? html`<lui-icon name=${node.icon} size="sm"></lui-icon>` : nothing}
                <span class="node-label">${node.label}</span>
              </button>
              ${hasChildren && expanded ? this.renderNodes(node.children!) : nothing}
            </li>
          `;
        })}
      </ul>
    `;
  }

  override render() {
    return html`
      <div part="base" role="tree" aria-label=${this.label}>
        ${this.renderNodes(this.items)}
      </div>
    `;
  }
}

registerElement('lui-tree-view', LuiTreeView);
declare global { interface HTMLElementTagNameMap { 'lui-tree-view': LuiTreeView; } }
