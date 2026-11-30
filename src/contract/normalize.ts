/**
 * Deterministic contract normalizer for LambdaUI Custom Elements Manifest.
 *
 * Ensures every component in `dist/custom-elements.json` exposes explicit,
 * unambiguous metadata (`label`, `group`, `exposure`, `readonly`,
 * `mutableAtRuntime`, `visuallyEditable`, `bindable`, `nullable`, `required`,
 * `translatable`, `serializable`, `editor`, normalized slots/events/tokens/layout)
 * so generic visual editors never have to guess missing defaults.
 */
import type {
  ComponentCategory,
  ContractEditorMetadata,
  ContractEvent,
  ContractLayout,
  ContractProperty,
  ContractSlot,
  ContractTokenRef,
  EditorControlType,
  LuiComponentContract,
  PropertyGroup,
  TokenValueType,
} from './types.js';

const GROUP_ORDER: ReadonlyArray<{ id: PropertyGroup; label: string }> = [
  { id: 'content', label: 'Content' },
  { id: 'data', label: 'Data' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'layout', label: 'Layout' },
  { id: 'state', label: 'State' },
  { id: 'behavior', label: 'Behavior' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'advanced', label: 'Advanced' },
];

const CATEGORY_ICONS: Record<ComponentCategory, string> = {
  typography: 'edit',
  content: 'file',
  actions: 'sparkles',
  inputs: 'sliders',
  selection: 'check-circle',
  forms: 'layers',
  feedback: 'bell',
  layout: 'panel-left',
  overlays: 'layers',
  navigation: 'menu',
  data: 'activity',
  other: 'settings',
};

export function humanizeIdentifier(raw: string): string {
  if (!raw) return 'Default';
  const cleaned = raw
    .replace(/^--lui-/, '')
    .replace(/^lui-/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!cleaned) return 'Default';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

function inferGroup(prop: ContractProperty): PropertyGroup {
  if (prop.group) return prop.group;
  if (prop.exposure === 'technical') return 'advanced';
  if (prop.type === 'array' || prop.type === 'object' || prop.type === 'schema') return 'data';
  if (/^(aria|.*Label$|label$)/.test(prop.name) && prop.concept === 'content' && prop.name !== 'heading') {
    if (prop.name.endsWith('Label') && prop.name !== 'label') return 'accessibility';
  }
  switch (prop.concept) {
    case 'content':
      return 'content';
    case 'variant':
    case 'tone':
    case 'size':
    case 'appearance':
      return 'appearance';
    case 'layout':
      return 'layout';
    case 'state':
      return 'state';
    case 'config':
    default:
      return 'behavior';
  }
}

function inferEditorControl(prop: ContractProperty): EditorControlType {
  if (prop.editor?.control) return prop.editor.control;
  if (prop.name === 'icon' || (prop.name === 'name' && prop.description.toLowerCase().includes('icon'))) {
    return 'icon';
  }
  switch (prop.type) {
    case 'boolean':
      return 'boolean';
    case 'number':
      return 'number';
    case 'integer':
      return 'integer';
    case 'color':
      return 'color';
    case 'length':
      return 'length';
    case 'resource':
      return 'resource';
    case 'enum':
      return (prop.allowedValues?.length ?? 0) > 0 && (prop.allowedValues?.length ?? 0) <= 3
        ? 'segmented'
        : 'select';
    case 'array':
      return prop.schema && '$defs' in prop.schema ? 'tree' : 'array';
    case 'object':
      return 'object';
    case 'schema':
      return 'json';
    case 'string':
    default:
      return prop.name === 'description' || prop.name === 'message' ? 'textarea' : 'text';
  }
}

function inferTokenType(token: ContractTokenRef): TokenValueType {
  if (token.type) return token.type;
  const n = token.name;
  if (/(radius)/.test(n)) return 'radius';
  if (/(space|padding|gap)/.test(n)) return 'spacing';
  if (/(shadow)/.test(n)) return 'shadow';
  if (/(duration)/.test(n)) return 'duration';
  if (/(font-weight)/.test(n)) return 'font-weight';
  if (/(font-sans|font-mono|font-display)/.test(n)) return 'font-family';
  if (/(opacity)/.test(n)) return 'opacity';
  if (/(width|height|size|text-(xs|sm|md|base|lg|xl|2xl|3xl|4xl))/.test(n)) return 'length';
  if (/(bg|surface|text|color|border|accent|danger|success|warning|info|backdrop|focus-ring-color)/.test(n)) {
    return 'color';
  }
  return 'other';
}

function normalizeProperty(prop: ContractProperty, index: number): ContractProperty {
  const readonly = prop.readonly ?? false;
  const exposure = prop.exposure ?? (readonly ? 'observable' : 'configurable');
  const programmaticOnly = prop.programmaticOnly ?? false;
  const serializable = prop.serializable ?? !programmaticOnly;
  const mutableAtRuntime = prop.mutableAtRuntime ?? !readonly;
  const visuallyEditable =
    prop.visuallyEditable ??
    (!readonly && !programmaticOnly && exposure !== 'technical');
  const bindable = prop.bindable ?? exposure !== 'technical';
  const group = inferGroup({ ...prop, exposure });
  const control = inferEditorControl(prop);

  const optionLabels =
    prop.editor?.optionLabels ??
    (prop.allowedValues
      ? Object.fromEntries(prop.allowedValues.map((v) => [String(v), humanizeIdentifier(String(v))]))
      : undefined);

  return {
    ...prop,
    label: prop.label ?? humanizeIdentifier(prop.name),
    group,
    exposure,
    required: prop.required ?? false,
    nullable: prop.nullable ?? false,
    readonly,
    mutableAtRuntime,
    visuallyEditable,
    bindable,
    serializable,
    programmaticOnly,
    reflectsAttribute: prop.reflectsAttribute ?? false,
    translatable: prop.translatable ?? false,
    editor: {
      ...prop.editor,
      control,
      order: prop.editor?.order ?? index,
      ...(optionLabels ? { optionLabels } : {}),
    },
  };
}

function normalizeEvent(ev: ContractEvent): ContractEvent {
  const hasPayload = ev.hasPayload ?? Boolean(ev.payloadSchema);
  let valueSource = ev.valueSource;
  if (!valueSource && ev.updatesProperty) {
    const payloadProps =
      ev.payloadSchema &&
      typeof ev.payloadSchema === 'object' &&
      ev.payloadSchema.properties &&
      typeof ev.payloadSchema.properties === 'object'
        ? (ev.payloadSchema.properties as Record<string, unknown>)
        : null;
    const key = ev.payloadProperty ?? ev.updatesProperty;
    valueSource = hasPayload && payloadProps && key in payloadProps ? 'payload' : 'property';
  }
  return {
    ...ev,
    label: ev.label ?? humanizeIdentifier(ev.name),
    hasPayload,
    ...(valueSource ? { valueSource } : {}),
  };
}

function normalizeSlot(slot: ContractSlot): ContractSlot {
  const hasExplicitElements = Array.isArray(slot.allowedElements) && slot.allowedElements.length > 0;
  const allowsText = slot.allowsText ?? !hasExplicitElements;
  const allowsElements = slot.allowsElements ?? true;
  const allowedContentTypes =
    slot.allowedContentTypes ??
    ([
      ...(allowsText ? (['text'] as const) : []),
      ...(allowsElements ? (['element'] as const) : []),
    ] as ReadonlyArray<'text' | 'element'>);
  const maxItems =
    slot.maxItems ?? (slot.cardinality === 'single' ? 1 : undefined);
  return {
    ...slot,
    label: slot.label ?? (slot.name ? humanizeIdentifier(slot.name) : 'Default content'),
    allowedContentTypes,
    allowsText,
    allowsElements,
    ...(maxItems !== undefined ? { maxItems } : {}),
    required: slot.required ?? false,
  };
}

function normalizeToken(token: ContractTokenRef): ContractTokenRef {
  return {
    ...token,
    label: token.label ?? humanizeIdentifier(token.name),
    type: inferTokenType(token),
    localOverride: token.localOverride ?? token.layer !== 'global',
  };
}

function normalizeLayout(layout: ContractLayout): ContractLayout {
  return {
    ...layout,
    interactiveResizable: layout.interactiveResizable ?? layout.resizable,
    editorResizable: layout.editorResizable ?? (layout.sizingModes.includes('fixed') || layout.sizingModes.includes('fill')),
  };
}

function normalizeEditor(
  contract: LuiComponentContract,
  normalizedProps: ContractProperty[],
): ContractEditorMetadata {
  const existing = contract.editor;
  const grouped = new Map<PropertyGroup, string[]>();
  for (const p of normalizedProps) {
    if (p.exposure === 'technical') continue;
    const g = p.group ?? 'behavior';
    const list = grouped.get(g) ?? [];
    list.push(p.name);
    grouped.set(g, list);
  }

  const autoGroups = GROUP_ORDER.filter((g) => (grouped.get(g.id)?.length ?? 0) > 0).map((g) => ({
    id: g.id,
    label: g.label,
    properties: grouped.get(g.id)!,
  }));

  const controls = {
    ...Object.fromEntries(normalizedProps.map((p) => [p.name, p.editor!.control])),
    ...(existing?.controls ?? {}),
  };

  return {
    category: existing?.category ?? contract.identity.category,
    icon: existing?.icon ?? CATEGORY_ICONS[contract.identity.category] ?? 'settings',
    description: existing?.description ?? contract.identity.description,
    propertyGroups: existing?.propertyGroups ?? autoGroups,
    controls,
    defaultInsertProps: existing?.defaultInsertProps ?? {},
    ...(existing?.defaultSlotContent !== undefined
      ? { defaultSlotContent: existing.defaultSlotContent }
      : {}),
    ...(existing?.defaultInsertSlots !== undefined
      ? { defaultInsertSlots: existing.defaultInsertSlots }
      : {}),
    previewStates:
      existing?.previewStates ??
      contract.states.filter((s) => s.previewable).map((s) => s.name),
    ...(existing?.compositionConstraints
      ? { compositionConstraints: existing.compositionConstraints }
      : {}),
    ...(existing?.examples ? { examples: existing.examples } : {}),
  };
}

/** Returns a fully normalized, explicit contract suitable for `dist/custom-elements.json`. */
export function normalizeContract(contract: LuiComponentContract): LuiComponentContract {
  const properties = contract.properties.map((p, i) => normalizeProperty(p, i));
  const events = contract.events.map(normalizeEvent);
  const slots = contract.slots.map(normalizeSlot);
  const tokens = contract.styles.tokens.map(normalizeToken);
  const layout = normalizeLayout(contract.layout);
  const editor = normalizeEditor(contract, properties);

  return {
    ...contract,
    identity: {
      ...contract.identity,
      kind: contract.identity.kind ?? 'component',
    },
    properties,
    events,
    slots,
    styles: {
      ...contract.styles,
      tokens,
    },
    layout,
    editor,
  };
}
