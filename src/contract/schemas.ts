/**
 * Shared reusable JSON Schema Draft-07 definitions for structured LambdaUI
 * component properties and typed custom-event payloads.
 *
 * Visual editors and AI agents can introspect these schemas directly from
 * `dist/custom-elements.json` without hardcoding any component-specific logic.
 */

export const LISTBOX_OPTION_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Option',
  additionalProperties: false,
  required: ['value', 'label'],
  properties: {
    value: { type: 'string', title: 'Value', minLength: 1, description: 'Unique option identifier.' },
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Visible option text.', 'x-translatable': true },
    disabled: { type: 'boolean', title: 'Disabled', default: false, description: 'Prevents selecting this option.' },
    group: { type: 'string', title: 'Group', description: 'Optional option group heading.', 'x-translatable': true },
  },
};

export const LISTBOX_OPTIONS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Options',
  description: 'Selectable option items.',
  items: LISTBOX_OPTION_SCHEMA,
};

export const CYCLE_OPTION_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Cycle Option',
  additionalProperties: false,
  required: ['value', 'icon', 'label'],
  properties: {
    value: { type: 'string', title: 'Value', minLength: 1, description: 'Unique state identifier.' },
    icon: { type: 'string', title: 'Icon', minLength: 1, description: 'Registered icon name.', 'x-editor': 'icon' },
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Accessible state label.', 'x-translatable': true },
    tone: {
      type: 'string',
      title: 'Tone',
      enum: ['primary', 'neutral', 'success', 'warning', 'danger'],
      default: 'neutral',
      description: 'Optional semantic tone override for this state.',
    },
    variant: {
      type: 'string',
      title: 'Variant',
      enum: ['solid', 'outline', 'ghost'],
      default: 'outline',
      description: 'Optional button variant override for this state.',
    },
    disabled: { type: 'boolean', title: 'Disabled', default: false, description: 'Skips this option when cycling.' },
  },
};

export const CYCLE_OPTIONS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Cycle Options',
  description: 'Ordered list of states cycled on activation.',
  items: CYCLE_OPTION_SCHEMA,
};

export const SEGMENTED_OPTION_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Segment',
  additionalProperties: false,
  required: ['value', 'label'],
  properties: {
    value: { type: 'string', title: 'Value', minLength: 1, description: 'Segment identifier.' },
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Visible segment label.', 'x-translatable': true },
    disabled: { type: 'boolean', title: 'Disabled', default: false, description: 'Disables this segment.' },
  },
};

export const SEGMENTED_OPTIONS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Segments',
  description: 'Mutually exclusive segments.',
  items: SEGMENTED_OPTION_SCHEMA,
};

export const DATA_TABLE_COLUMN_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Column',
  additionalProperties: false,
  required: ['key', 'label'],
  properties: {
    key: { type: 'string', title: 'Key', minLength: 1, description: 'Row object property key.' },
    label: { type: 'string', title: 'Header Label', minLength: 1, description: 'Column header text.', 'x-translatable': true },
    sortable: { type: 'boolean', title: 'Sortable', default: false, description: 'Enables sort button in column header.' },
    align: {
      type: 'string',
      title: 'Alignment',
      enum: ['start', 'center', 'end'],
      default: 'start',
      description: 'Cell text alignment.',
    },
    width: { type: 'string', title: 'Width', description: 'Optional CSS column width (e.g. 12rem).', 'x-editor': 'length' },
    render: {
      title: 'Custom Cell Renderer',
      description: 'Programmatic JavaScript function `(row) => TemplateResult | string`. Not declaratively serializable.',
      readOnly: true,
      'x-programmatic': true,
    },
  },
};

export const DATA_TABLE_COLUMNS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Columns',
  description: 'Table column definitions.',
  items: DATA_TABLE_COLUMN_SCHEMA,
};

export const DATA_TABLE_ROWS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Rows',
  description: 'Consumer-supplied array of arbitrary record objects.',
  items: {
    type: 'object',
    title: 'Row Record',
    additionalProperties: true,
  },
};

export const DATA_TABLE_ACTION_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Row Action',
  additionalProperties: false,
  required: ['id', 'label'],
  properties: {
    id: { type: 'string', title: 'Action ID', minLength: 1, description: 'Identifier emitted in lui-row-action.' },
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Accessible action label.', 'x-translatable': true },
    icon: { type: 'string', title: 'Icon', default: 'more-horizontal', description: 'Registered icon name.', 'x-editor': 'icon' },
    tone: {
      type: 'string',
      title: 'Tone',
      enum: ['primary', 'neutral', 'success', 'warning', 'danger'],
      default: 'neutral',
      description: 'Semantic icon button tone.',
    },
  },
};

export const DATA_TABLE_ACTIONS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Row Actions',
  description: 'Generic per-row action buttons.',
  items: DATA_TABLE_ACTION_SCHEMA,
};

export const STRING_ARRAY_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Identifiers',
  items: { type: 'string', title: 'ID' },
};

export const CHART_POINT_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Data Point',
  additionalProperties: false,
  required: ['label', 'value'],
  properties: {
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Category or axis label.', 'x-translatable': true },
    value: { type: 'number', title: 'Value', description: 'Numeric data value (positive, zero, or negative).' },
    color: { type: 'string', title: 'Color', description: 'Optional CSS color or token override.', 'x-editor': 'color' },
  },
};

export const CHART_DATA_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Chart Data',
  description: 'Ordered data points rendered by the chart.',
  items: CHART_POINT_SCHEMA,
};

export const BREADCRUMB_ITEM_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Breadcrumb Item',
  additionalProperties: false,
  required: ['label'],
  properties: {
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Visible breadcrumb text.', 'x-translatable': true },
    href: { type: 'string', title: 'URL', description: 'Optional navigation href.' },
  },
};

export const BREADCRUMBS_ITEMS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Breadcrumb Items',
  description: 'Ordered hierarchy path items.',
  items: BREADCRUMB_ITEM_SCHEMA,
};

export const TREE_NODE_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Tree Node',
  additionalProperties: false,
  required: ['id', 'label'],
  $defs: {
    TreeNode: {
      type: 'object',
      title: 'Tree Node',
      additionalProperties: false,
      required: ['id', 'label'],
      properties: {
        id: { type: 'string', title: 'ID', minLength: 1, description: 'Unique node identifier.' },
        label: { type: 'string', title: 'Label', minLength: 1, description: 'Visible node text.', 'x-translatable': true },
        icon: { type: 'string', title: 'Icon', description: 'Optional registered icon name.', 'x-editor': 'icon' },
        children: {
          type: 'array',
          title: 'Children',
          description: 'Nested child nodes.',
          items: { $ref: '#/$defs/TreeNode' },
        },
      },
    },
  },
  properties: {
    id: { type: 'string', title: 'ID', minLength: 1, description: 'Unique node identifier.' },
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Visible node text.', 'x-translatable': true },
    icon: { type: 'string', title: 'Icon', description: 'Optional registered icon name.', 'x-editor': 'icon' },
    children: {
      type: 'array',
      title: 'Children',
      description: 'Nested child nodes.',
      items: { $ref: '#/$defs/TreeNode' },
    },
  },
};

export const TREE_NODES_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Tree Nodes',
  description: 'Recursive hierarchical tree items.',
  $defs: TREE_NODE_SCHEMA.$defs,
  items: { $ref: '#/$defs/TreeNode' },
};

export const STEP_ITEM_SCHEMA: Record<string, unknown> = {
  type: 'object',
  title: 'Step',
  additionalProperties: false,
  required: ['id', 'label'],
  properties: {
    id: { type: 'string', title: 'ID', minLength: 1, description: 'Unique step identifier.' },
    label: { type: 'string', title: 'Label', minLength: 1, description: 'Step heading.', 'x-translatable': true },
    description: { type: 'string', title: 'Description', description: 'Optional step subtitle.', 'x-translatable': true },
    status: {
      type: 'string',
      title: 'Status',
      enum: ['pending', 'active', 'completed', 'error'],
      description: 'Optional explicit step status override.',
    },
  },
};

export const STEP_ITEMS_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Steps',
  description: 'Ordered workflow steps.',
  items: STEP_ITEM_SCHEMA,
};

export const ICON_CATALOG_SCHEMA: Record<string, unknown> = {
  type: 'array',
  title: 'Icon catalog',
  items: {
    type: 'object',
    required: ['id', 'name'],
    properties: {
      id: { type: 'string', minLength: 1, description: 'Unique icon registry identifier.' },
      name: { type: 'string', minLength: 1, 'x-translatable': true },
      description: { type: 'string', 'x-translatable': true },
      categories: { type: 'array', items: { type: 'string', minLength: 1 } },
      keywords: { type: 'array', items: { type: 'string', minLength: 1 } },
      aliases: { type: 'array', items: { type: 'string', minLength: 1 } },
    },
  },
};
