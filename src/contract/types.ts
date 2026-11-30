/**
 * LambdaUI Component Contract Specification v1.1.0 — TypeScript definitions.
 *
 * Every LambdaUI component defines a single `*.contract.ts` file typed with
 * `LuiComponentContract`. The Custom Elements Manifest analyzer normalizes and
 * merges this object into `declaration['x-lui']` and derives `slots`, `events`,
 * `cssParts`, and `cssProperties` from it, preventing manual duplication.
 */

export const CONTRACT_VERSION = '1.1.0' as const;
export type SupportedContractVersion = '1.0.0' | '1.1.0';

export type Stability = 'experimental' | 'beta' | 'stable' | 'deprecated';

export type ComponentKind = 'primitive' | 'component' | 'composite' | 'layout' | 'template';

export type ComponentCategory =
  | 'typography'
  | 'content'
  | 'actions'
  | 'inputs'
  | 'selection'
  | 'forms'
  | 'feedback'
  | 'layout'
  | 'overlays'
  | 'navigation'
  | 'data'
  | 'other';

export interface DeprecationInfo {
  since: string;
  reason: string;
  replacement?: string;
}

export interface ContractIdentity {
  /** Stable public identifier, independent of file location (e.g. `lui.button`). */
  id: string;
  /** Human-readable component name (e.g. `Button`). */
  name: string;
  /** Concise summary of what the component does. */
  description: string;
  category: ComponentCategory;
  contractVersion: SupportedContractVersion;
  /** NPM package name (e.g. `@simplelambda/lambdaui`). */
  package: string;
  /** Custom element tag name (e.g. `lui-button`). */
  tagName: string;
  /** Package subpath entrypoint (e.g. `@simplelambda/lambdaui/button`). */
  entrypoint: string;
  /** Architectural tier of this element. Defaults to `'component'`. */
  kind?: ComponentKind;
  stability: Stability;
  deprecation?: DeprecationInfo;
}

export type PropertyConcept =
  | 'content'
  | 'config'
  | 'variant'
  | 'tone'
  | 'size'
  | 'state'
  | 'appearance'
  | 'layout';

export type PropertyGroup =
  | 'content'
  | 'appearance'
  | 'layout'
  | 'behavior'
  | 'data'
  | 'state'
  | 'accessibility'
  | 'advanced';

export type PropertyExposure = 'configurable' | 'observable' | 'technical';

export type PropertyValueType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'enum'
  | 'array'
  | 'object'
  | 'resource'
  | 'color'
  | 'length'
  | 'schema';

export type EditorControlType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'select'
  | 'segmented'
  | 'color'
  | 'icon'
  | 'length'
  | 'resource'
  | 'array'
  | 'object'
  | 'json'
  | 'tree'
  | 'reference';

export interface PropertyEditorHint {
  control: EditorControlType;
  /** Optional human-readable labels for enum values without changing technical identifiers. */
  optionLabels?: Record<string, string>;
  /** Optional display order within its inspector group. */
  order?: number;
  /** Optional declarative cross-property constraints (e.g. `lte: 'maxWidth'`). */
  constraints?: {
    lteProperty?: string;
    gteProperty?: string;
    uniqueItemKey?: string;
    relevantWhen?: Record<string, string | number | boolean>;
  };
}

export interface ContractProperty {
  name: string;
  /** Human-readable label for visual inspectors (auto-derived if omitted). */
  label?: string;
  /** Conceptual role of this property, enforcing separation of concerns. */
  concept: PropertyConcept;
  /** Inspector grouping category (auto-derived from concept/type if omitted). */
  group?: PropertyGroup;
  /** API classification: consumer-configurable, read-only observable, or inter-component technical. */
  exposure?: PropertyExposure;
  type: PropertyValueType;
  description: string;
  default?: unknown;
  required?: boolean;
  allowedValues?: ReadonlyArray<string | number>;
  min?: number;
  max?: number;
  step?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  unit?: string;
  nullable?: boolean;
  readonly?: boolean;
  mutableAtRuntime?: boolean;
  bindable?: boolean;
  visuallyEditable?: boolean;
  /** True when the value can be serialized to declarative JSON (false for callbacks/functions). */
  serializable?: boolean;
  /** True when this property can only be configured via JavaScript code. */
  programmaticOnly?: boolean;
  reflectsAttribute?: boolean;
  attribute?: string;
  translatable?: boolean;
  deprecated?: DeprecationInfo;
  /** JSON Schema Draft-07 fragment required for declaratively editable `array` / `object` / `schema` properties. */
  schema?: Record<string, unknown>;
  /** Suggested visual editor control and declarative constraints. */
  editor?: PropertyEditorHint;
}

export interface ContractState {
  name: string;
  kind: 'functional' | 'interaction';
  description: string;
  /** Whether consumers can set this state via a public property. */
  controllable: boolean;
  /** Whether the state is observable (via property, attribute, or `:state()`). */
  observable: boolean;
  /** Whether a visual editor can simulate this state without side effects. */
  previewable: boolean;
  /** Matching property name if controllable. */
  property?: string;
  /** Matching CSS custom state name if exposed via `ElementInternals.states`. */
  cssState?: string;
}

export interface ContractEvent {
  name: string;
  /** Human-readable event label (auto-derived if omitted). */
  label?: string;
  /** True for native DOM events (`input`, `change`, `focus`, `blur`), false for custom `lui-*`. */
  standard: boolean;
  description: string;
  /** When the event is emitted. */
  when: string;
  type?: string;
  /** Explicitly indicates whether `event.detail` carries a structured payload. */
  hasPayload?: boolean;
  payloadSchema?: Record<string, unknown>;
  bubbles: boolean;
  composed: boolean;
  cancelable: boolean;
  /** Public property updated by or synced with this event, if any. */
  updatesProperty?: string;
  /** Property key inside `event.detail` that maps to `updatesProperty` (defaults to `updatesProperty`). */
  payloadProperty?: string;
  /** Where to read the updated property value when this event fires: from `event.detail` or by re-reading `element[updatesProperty]`. */
  valueSource?: 'payload' | 'property';
  userInitiatedOnly: boolean;
  /** Behaviour when the component is disabled or readonly. */
  whenDisabledOrReadonly: 'suppressed' | 'allowed' | 'readonly-suppressed';
}

export interface ContractMethod {
  name: string;
  description: string;
  parameters?: ReadonlyArray<{
    name: string;
    type: string;
    optional?: boolean;
    description: string;
  }>;
  returns?: string;
  throws?: ReadonlyArray<string>;
}

export type SlotContentType = 'text' | 'element';

export type DeclarativeSlotNode = string | DeclarativeComponentNode;

export interface DeclarativeComponentNode {
  /** Optional stable contract identity ID (e.g. `lui.tab-panel`). */
  component?: string;
  /** Custom element tag name (e.g. `lui-tab-panel`). */
  tagName: string;
  /** Optional package identifier (e.g. `@simplelambda/lambdaui`). */
  package?: string;
  /** Serializable component properties. */
  properties?: Record<string, unknown>;
  /** Slot assignments keyed by slot name (`""` for default slot). */
  slots?: Record<string, string | ReadonlyArray<DeclarativeSlotNode>>;
  /** Local CSS custom property overrides (`--lui-*`). */
  tokens?: Record<string, string>;
}

export interface ContractSlot {
  /** Empty string `""` for the default unnamed slot. */
  name: string;
  /** Human-readable slot label (auto-derived if omitted). */
  label?: string;
  description: string;
  /** Human-readable summary of allowed content. */
  allowedContent?: string;
  /** Machine-interpretable allowed content kinds (`['text']`, `['element']`, or `['text', 'element']`). */
  allowedContentTypes?: ReadonlyArray<SlotContentType>;
  allowsText?: boolean;
  allowsElements?: boolean;
  /** Explicit allowlist of element tag names (e.g. `['lui-tab-panel']`). Omit when any element is accepted. */
  allowedElements?: ReadonlyArray<string>;
  cardinality: 'single' | 'multiple' | 'optional';
  /** Optional minimum number of items/elements. */
  minItems?: number;
  /** Optional maximum number of items/elements. */
  maxItems?: number;
  required?: boolean;
  defaultContent?: string;
  /** Optional declarative default child nodes for element-based slots. */
  defaultNodes?: ReadonlyArray<DeclarativeComponentNode>;
  semanticConstraints?: string;
}

export type TokenValueType =
  | 'color'
  | 'length'
  | 'number'
  | 'opacity'
  | 'font-family'
  | 'font-weight'
  | 'duration'
  | 'shadow'
  | 'spacing'
  | 'radius'
  | 'other';

export interface ContractTokenRef {
  name: string;
  /** Human-readable token label (auto-derived if omitted). */
  label?: string;
  layer: 'global' | 'semantic' | 'component';
  type?: TokenValueType;
  description: string;
  default?: string;
  unit?: string;
  inheritsFrom?: string;
  localOverride?: boolean;
}

export interface ContractCssPart {
  name: string;
  description: string;
}

export interface ContractStyles {
  hostDisplay: 'inline' | 'inline-block' | 'inline-flex' | 'block' | 'flex' | 'grid' | 'contents';
  tokens: ReadonlyArray<ContractTokenRef>;
  parts: ReadonlyArray<ContractCssPart>;
}

export interface ContractLayout {
  intrinsicSize: 'content' | 'control-height' | 'fill-inline' | 'fixed';
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
  sizingModes: ReadonlyArray<'auto' | 'fixed' | 'fill'>;
  canGrow: boolean;
  canShrink: boolean;
  flexGridBehavior: string;
  multiline: boolean;
  /** True when the component can be resized interactively or by an editor. */
  resizable: boolean;
  /** True when the component itself provides an interactive drag/keyboard resizer (e.g. Sidebar, SplitPane). */
  interactiveResizable?: boolean;
  /** True when an external visual editor may freely adjust the component's outer box dimensions. */
  editorResizable?: boolean;
  overflow: 'visible' | 'hidden' | 'ellipsis' | 'scroll' | 'wrap';
}

export interface ContractEditorMetadata {
  category: ComponentCategory;
  icon: string;
  description: string;
  propertyGroups?: ReadonlyArray<{
    id: string;
    label: string;
    properties: ReadonlyArray<string>;
  }>;
  controls?: Record<string, EditorControlType>;
  defaultInsertProps?: Record<string, unknown>;
  /** Optional default text inserted into the default slot when dropped into a visual editor. */
  defaultSlotContent?: string;
  /** Optional declarative slot presets (text or child component trees) keyed by slot name (`""` for default). */
  defaultInsertSlots?: Record<string, string | ReadonlyArray<DeclarativeSlotNode>>;
  previewStates?: ReadonlyArray<string>;
  compositionConstraints?: {
    allowedParents?: ReadonlyArray<string>;
    allowedChildren?: ReadonlyArray<string>;
  };
  examples?: ReadonlyArray<{
    title: string;
    code: string;
  }>;
}

export interface ContractCapability {
  name: string;
  optional: boolean;
  description: string;
  fallbackBehavior: string;
}

export interface ContractComposition {
  /** Tag names of LambdaUI components composed internally. */
  components?: ReadonlyArray<string>;
  /** CSS parts forwarded upward from nested components via `exportparts`. */
  exportedParts?: ReadonlyArray<{
    from: string;
    part: string;
    as: string;
  }>;
  /** Slot names representing consumer-replaceable content regions. */
  replaceableRegions?: ReadonlyArray<string>;
}

export interface LuiComponentContract {
  identity: ContractIdentity;
  properties: ReadonlyArray<ContractProperty>;
  states: ReadonlyArray<ContractState>;
  events: ReadonlyArray<ContractEvent>;
  methods?: ReadonlyArray<ContractMethod>;
  slots: ReadonlyArray<ContractSlot>;
  styles: ContractStyles;
  layout: ContractLayout;
  composition?: ContractComposition;
  editor?: ContractEditorMetadata;
  capabilities?: ReadonlyArray<ContractCapability>;
}

/** Identity helper providing full TypeScript inference and checking for component contracts. */
export function defineContract(contract: LuiComponentContract): LuiComponentContract {
  return contract;
}
