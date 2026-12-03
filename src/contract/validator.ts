/**
 * Reusable contract & declarative configuration validator for LambdaUI v1.1.0.
 *
 * Exposed as a dedicated subpath (`@simplelambda/lambdaui/contract/validator`)
 * so visual editors (e.g. SimpleAppStudio) and the generic inspector share the
 * exact same validation rules without adding AJV to the core component bundle.
 */
import Ajv, { type ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import type {
  ContractProperty,
  ContractSlot,
  DeclarativeComponentNode,
  DeclarativeSlotNode,
  LuiComponentContract,
} from './types.js';
import { normalizeContract } from './normalize.js';

export interface ValidationIssue {
  path: string;
  code: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface ContractRegistryEntry {
  contract: LuiComponentContract;
  /** When false, metadata may be inspected but live instantiation/execution is not authorized. */
  authorized?: boolean;
}

export type ContractRegistry =
  | ReadonlyMap<string, ContractRegistryEntry>
  | Readonly<Record<string, ContractRegistryEntry>>
  | ReadonlyArray<ContractRegistryEntry>;

export interface ValidatePropertiesOptions {
  /** When true, missing required properties produce validation errors. */
  checkRequired?: boolean;
  /** When true, readonly properties are permitted (default: false). */
  allowReadonly?: boolean;
}

export interface ValidateNodeOptions {
  /** When true (default), nodes whose registry entry has `authorized: false` are rejected. */
  requireAuthorized?: boolean;
  /** Optional extra CSS custom properties permitted beyond `contract.styles.tokens`. */
  allowedTokens?: ReadonlySet<string>;
  /** Maximum recursion depth for nested slot trees (default: 24). */
  maxDepth?: number;
  /** When true, missing required properties on nodes produce errors (default: false). */
  checkRequired?: boolean;
}

const FORBIDDEN_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'innerHTML',
  'outerHTML',
  'insertAdjacentHTML',
  'srcdoc',
]);

const DOM_INTERNAL_KEYS = new Set([
  'textContent',
  'innerText',
  'style',
  'className',
  'classList',
  'dataset',
  'slot',
  'part',
  'shadowRoot',
  'parentNode',
  'parentElement',
  'ownerDocument',
]);

const UNSAFE_CSS_VALUE_RE = /[;{}]|<\/|javascript:|expression\s*\(/i;

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

type CspValidateFn = ((data: unknown) => boolean) & {
  errors?: Array<{ instancePath: string; message: string }> | null;
};

function resolveLocalRef(root: Record<string, unknown>, ref: string): Record<string, unknown> | null {
  if (!ref.startsWith('#/')) return null;
  const parts = ref.slice(2).split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur: unknown = root;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return null;
    }
  }
  return isPlainObject(cur) ? cur : null;
}

function evalJsonSchemaCspSafe(
  value: unknown,
  schema: Record<string, unknown>,
  root: Record<string, unknown>,
  instancePath: string,
  errors: Array<{ instancePath: string; message: string }>,
): void {
  if (typeof schema.$ref === 'string') {
    const resolved = resolveLocalRef(root, schema.$ref);
    if (!resolved) {
      errors.push({ instancePath, message: `unresolved $ref ${schema.$ref}` });
      return;
    }
    evalJsonSchemaCspSafe(value, resolved, root, instancePath, errors);
    return;
  }

  if (schema.const !== undefined && value !== schema.const) {
    errors.push({ instancePath, message: `must be equal to constant` });
    return;
  }
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) {
    errors.push({ instancePath, message: `must be equal to one of the allowed values` });
    return;
  }

  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const matchesType = types.some((t) => {
      if (t === 'null') return value === null;
      if (t === 'array') return Array.isArray(value);
      if (t === 'object') return isPlainObject(value);
      if (t === 'integer') return typeof value === 'number' && Number.isInteger(value);
      if (t === 'number') return typeof value === 'number' && Number.isFinite(value);
      return typeof value === t;
    });
    if (!matchesType) {
      errors.push({ instancePath, message: `must be ${types.join(' or ')}` });
      return;
    }
  }

  if (typeof value === 'string') {
    if (typeof schema.minLength === 'number' && value.length < schema.minLength) {
      errors.push({ instancePath, message: `must NOT have fewer than ${schema.minLength} characters` });
    }
    if (typeof schema.maxLength === 'number' && value.length > schema.maxLength) {
      errors.push({ instancePath, message: `must NOT have more than ${schema.maxLength} characters` });
    }
  }

  if (typeof value === 'number') {
    if (typeof schema.minimum === 'number' && value < schema.minimum) {
      errors.push({ instancePath, message: `must be >= ${schema.minimum}` });
    }
    if (typeof schema.maximum === 'number' && value > schema.maximum) {
      errors.push({ instancePath, message: `must be <= ${schema.maximum}` });
    }
  }

  if (Array.isArray(value)) {
    if (typeof schema.minItems === 'number' && value.length < schema.minItems) {
      errors.push({ instancePath, message: `must NOT have fewer than ${schema.minItems} items` });
    }
    if (typeof schema.maxItems === 'number' && value.length > schema.maxItems) {
      errors.push({ instancePath, message: `must NOT have more than ${schema.maxItems} items` });
    }
    if (isPlainObject(schema.items)) {
      for (let i = 0; i < value.length; i++) {
        evalJsonSchemaCspSafe(value[i], schema.items, root, `${instancePath}/${i}`, errors);
      }
    }
  }

  if (isPlainObject(value)) {
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (typeof reqKey === 'string' && !(reqKey in value)) {
          errors.push({ instancePath, message: `must have required property '${reqKey}'` });
        }
      }
    }
    const props = isPlainObject(schema.properties) ? schema.properties : {};
    for (const [k, v] of Object.entries(value)) {
      if (k in props && isPlainObject(props[k])) {
        evalJsonSchemaCspSafe(v, props[k] as Record<string, unknown>, root, `${instancePath}/${k}`, errors);
      } else if (schema.additionalProperties === false) {
        errors.push({ instancePath: `${instancePath}/${k}`, message: `must NOT have additional properties` });
      }
    }
  }

  if (Array.isArray(schema.allOf)) {
    for (const sub of schema.allOf) {
      if (isPlainObject(sub)) evalJsonSchemaCspSafe(value, sub, root, instancePath, errors);
    }
  }
  if (Array.isArray(schema.anyOf)) {
    const anyPassed = schema.anyOf.some((sub) => {
      if (!isPlainObject(sub)) return false;
      const subErrs: Array<{ instancePath: string; message: string }> = [];
      evalJsonSchemaCspSafe(value, sub, root, instancePath, subErrs);
      return subErrs.length === 0;
    });
    if (!anyPassed) errors.push({ instancePath, message: 'must match a schema in anyOf' });
  }
  if (Array.isArray(schema.oneOf)) {
    let passCount = 0;
    for (const sub of schema.oneOf) {
      if (!isPlainObject(sub)) continue;
      const subErrs: Array<{ instancePath: string; message: string }> = [];
      evalJsonSchemaCspSafe(value, sub, root, instancePath, subErrs);
      if (subErrs.length === 0) passCount += 1;
    }
    if (passCount !== 1) errors.push({ instancePath, message: 'must match exactly one schema in oneOf' });
  }
}

function createCspSafeValidator(schema: Record<string, unknown>): CspValidateFn {
  const fn: CspValidateFn = (data: unknown): boolean => {
    const errors: Array<{ instancePath: string; message: string }> = [];
    evalJsonSchemaCspSafe(data, schema, schema, '', errors);
    fn.errors = errors.length > 0 ? errors : null;
    return errors.length === 0;
  };
  fn.errors = null;
  return fn;
}

type CompiledEntry =
  | { ok: true; fn: ValidateFunction | CspValidateFn }
  | { ok: false; error: string };

const compiledSchemaCache = new WeakMap<object, CompiledEntry>();

function compileSchema(schema: Record<string, unknown>): CompiledEntry {
  const cached = compiledSchemaCache.get(schema);
  if (cached) return cached;
  try {
    const fn = ajv.compile(schema);
    const entry: CompiledEntry = { ok: true, fn };
    compiledSchemaCache.set(schema, entry);
    return entry;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (err instanceof EvalError || /unsafe-eval|Content Security Policy|Refused to evaluate/i.test(message)) {
      const entry: CompiledEntry = { ok: true, fn: createCspSafeValidator(schema) };
      compiledSchemaCache.set(schema, entry);
      return entry;
    }
    const entry: CompiledEntry = { ok: false, error: message };
    compiledSchemaCache.set(schema, entry);
    return entry;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function checkSerializableTree(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  seen = new WeakSet<object>(),
): void {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      issues.push({
        path,
        code: 'non-finite-number',
        message: 'Value must be a finite JSON number.',
      });
    }
    return;
  }
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') {
    issues.push({
      path,
      code: 'non-serializable',
      message: `Non-serializable value of type "${typeof value}" is not allowed in declarative configs.`,
    });
    return;
  }
  if (value === undefined) {
    issues.push({
      path,
      code: 'non-serializable',
      message: 'Undefined values are not valid JSON.',
    });
    return;
  }
  if (typeof value === 'object') {
    if (seen.has(value)) {
      issues.push({
        path,
        code: 'circular-reference',
        message: 'Circular references are not serializable.',
      });
      return;
    }
    seen.add(value);
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        checkSerializableTree(value[i], `${path}/${i}`, issues, seen);
      }
      return;
    }
    if (!isPlainObject(value)) {
      issues.push({
        path,
        code: 'non-plain-object',
        message: 'Only plain JSON objects are allowed in declarative configs.',
      });
      return;
    }
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        issues.push({
          path: `${path}/${key}`,
          code: 'forbidden-key',
          message: `Key "${key}" is forbidden in declarative configurations.`,
        });
        continue;
      }
      checkSerializableTree(value[key], `${path}/${key}`, issues, seen);
    }
  }
}

function resolveSchemaRef(
  schema: Record<string, unknown>,
  rootSchema: Record<string, unknown>,
): Record<string, unknown> | null {
  if (typeof schema.$ref !== 'string') return schema;
  const ref = schema.$ref;
  if (!ref.startsWith('#/')) return null;
  const segments = ref.slice(2).split('/');
  let cur: unknown = rootSchema;
  for (const seg of segments) {
    if (!cur || typeof cur !== 'object' || !(seg in (cur as Record<string, unknown>))) {
      return null;
    }
    cur = (cur as Record<string, unknown>)[seg];
  }
  if (!cur || typeof cur !== 'object') return null;
  return { ...(cur as Record<string, unknown>), ...schema, $ref: undefined };
}

function checkProgrammaticSchemaFields(
  value: unknown,
  rawSchema: Record<string, unknown>,
  rootSchema: Record<string, unknown>,
  path: string,
  issues: ValidationIssue[],
  depth = 0,
): void {
  if (depth > 16 || value === null || value === undefined) return;
  const schema = resolveSchemaRef(rawSchema, rootSchema);
  if (!schema) return;
  if (schema['x-programmatic']) {
    issues.push({
      path,
      code: 'programmatic-field',
      message: 'Programmatic-only field cannot be supplied in declarative JSON.',
    });
    return;
  }
  if (Array.isArray(value) && schema.items && typeof schema.items === 'object') {
    for (let i = 0; i < value.length; i++) {
      checkProgrammaticSchemaFields(
        value[i],
        schema.items as Record<string, unknown>,
        rootSchema,
        `${path}/${i}`,
        issues,
        depth + 1,
      );
    }
  } else if (isPlainObject(value) && schema.properties && typeof schema.properties === 'object') {
    const props = schema.properties as Record<string, Record<string, unknown>>;
    for (const [k, v] of Object.entries(value)) {
      if (props[k]) {
        checkProgrammaticSchemaFields(v, props[k], rootSchema, `${path}/${k}`, issues, depth + 1);
      }
    }
  }
}

/**
 * Validates a single property value against its contract definition,
 * JSON Schema (if present), serializability rules, and `editor.constraints`.
 */
export function validatePropertyValue(
  prop: ContractProperty,
  value: unknown,
  allProps?: Record<string, unknown>,
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const basePath = `/${prop.name}`;

  if (prop.programmaticOnly || prop.serializable === false) {
    issues.push({
      path: basePath,
      code: 'not-serializable',
      message: `Property "${prop.name}" is programmatic-only and cannot be set declaratively.`,
    });
    return { valid: false, issues };
  }

  if (value === undefined) {
    if (prop.required) {
      issues.push({
        path: basePath,
        code: 'required',
        message: `Property "${prop.name}" is required.`,
      });
    }
    return { valid: issues.length === 0, issues };
  }

  if (value === null) {
    if (prop.nullable) return { valid: true, issues: [] };
    issues.push({
      path: basePath,
      code: 'null-not-allowed',
      message: `Property "${prop.name}" does not allow null.`,
    });
    return { valid: false, issues };
  }

  // Ensure the entire value tree is strictly JSON-serializable and safe.
  checkSerializableTree(value, basePath, issues);
  if (issues.length > 0) return { valid: false, issues };

  // Strict runtime type checks per contract PropertyValueType.
  switch (prop.type) {
    case 'boolean':
      if (typeof value !== 'boolean') {
        issues.push({
          path: basePath,
          code: 'invalid-type',
          message: `Property "${prop.name}" must be a boolean (received ${typeof value}).`,
        });
      }
      break;

    case 'string':
    case 'color':
    case 'length':
    case 'resource':
      if (typeof value !== 'string') {
        issues.push({
          path: basePath,
          code: 'invalid-type',
          message: `Property "${prop.name}" must be a string (received ${Array.isArray(value) ? 'array' : typeof value}).`,
        });
      } else {
        if (prop.minLength !== undefined && value.length < prop.minLength) {
          issues.push({
            path: basePath,
            code: 'min-length',
            message: `Minimum length is ${prop.minLength}.`,
          });
        }
        if (prop.maxLength !== undefined && value.length > prop.maxLength) {
          issues.push({
            path: basePath,
            code: 'max-length',
            message: `Maximum length is ${prop.maxLength}.`,
          });
        }
        if (prop.pattern !== undefined) {
          try {
            const re = new RegExp(prop.pattern);
            if (!re.test(value)) {
              issues.push({
                path: basePath,
                code: 'pattern',
                message: `Value does not match required pattern /${prop.pattern}/.`,
              });
            }
          } catch (err) {
            issues.push({
              path: basePath,
              code: 'invalid-schema',
              message: `Invalid regex pattern "${prop.pattern}": ${err instanceof Error ? err.message : String(err)}`,
            });
          }
        }
      }
      break;

    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        issues.push({
          path: basePath,
          code: 'invalid-type',
          message: `Property "${prop.name}" must be a finite number.`,
        });
      } else {
        if (prop.min !== undefined && value < prop.min) {
          issues.push({ path: basePath, code: 'min', message: `Must be >= ${prop.min}.` });
        }
        if (prop.max !== undefined && value > prop.max) {
          issues.push({ path: basePath, code: 'max', message: `Must be <= ${prop.max}.` });
        }
      }
      break;

    case 'integer':
      if (typeof value !== 'number' || !Number.isInteger(value)) {
        issues.push({
          path: basePath,
          code: 'invalid-type',
          message: `Property "${prop.name}" must be an integer.`,
        });
      } else {
        if (prop.min !== undefined && value < prop.min) {
          issues.push({ path: basePath, code: 'min', message: `Must be >= ${prop.min}.` });
        }
        if (prop.max !== undefined && value > prop.max) {
          issues.push({ path: basePath, code: 'max', message: `Must be <= ${prop.max}.` });
        }
      }
      break;

    case 'enum':
      if (!Array.isArray(prop.allowedValues) || prop.allowedValues.length === 0) {
        issues.push({
          path: basePath,
          code: 'invalid-schema',
          message: `Enum property "${prop.name}" has no allowedValues defined.`,
        });
      } else if (!prop.allowedValues.includes(value as string | number)) {
        issues.push({
          path: basePath,
          code: 'invalid-enum',
          message: `Allowed values: ${prop.allowedValues.join(', ')}.`,
        });
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        issues.push({
          path: basePath,
          code: 'invalid-type',
          message: `Property "${prop.name}" must be an array.`,
        });
      }
      break;

    case 'object':
    case 'schema':
      if (!isPlainObject(value)) {
        issues.push({
          path: basePath,
          code: 'invalid-type',
          message: `Property "${prop.name}" must be an object.`,
        });
      }
      break;
  }

  // Stop before schema/constraint checks if base type failed.
  if (issues.length > 0) return { valid: false, issues };

  // JSON Schema validation (never ignore compilation errors such as broken $ref!).
  if (prop.schema !== undefined) {
    if (!isPlainObject(prop.schema)) {
      issues.push({
        path: basePath,
        code: 'invalid-schema',
        message: `Property "${prop.name}" has an invalid non-object JSON Schema.`,
      });
    } else {
      const compiled = compileSchema(prop.schema);
      if (!compiled.ok) {
        issues.push({
          path: basePath,
          code: 'invalid-schema',
          message: `Schema for "${prop.name}" could not be compiled: ${compiled.error}`,
        });
      } else {
        if (!compiled.fn(value)) {
          for (const err of compiled.fn.errors ?? []) {
            issues.push({
              path: `${basePath}${err.instancePath || ''}`,
              code: 'schema-violation',
              message: `${err.instancePath || '/'} ${err.message || 'schema validation failed'}`.trim(),
            });
          }
        }
        checkProgrammaticSchemaFields(value, prop.schema, prop.schema, basePath, issues);
      }
    }
  }

  // Editor constraints (uniqueItemKey, cross-property lteProperty / gteProperty).
  const constraints = prop.editor?.constraints;
  if (constraints) {
    if (constraints.uniqueItemKey && Array.isArray(value)) {
      const key = constraints.uniqueItemKey;
      const seen = new Set<unknown>();
      for (let i = 0; i < value.length; i++) {
        const item = value[i];
        if (isPlainObject(item) && key in item && item[key] !== undefined) {
          const itemKeyVal = item[key];
          if (seen.has(itemKeyVal)) {
            issues.push({
              path: `${basePath}/${i}/${key}`,
              code: 'duplicate-item-key',
              message: `Duplicate "${key}" value "${String(itemKeyVal)}" in "${prop.name}".`,
            });
          } else {
            seen.add(itemKeyVal);
          }
        }
      }
    }

    if (typeof value === 'number' && allProps) {
      if (constraints.lteProperty && allProps[constraints.lteProperty] !== undefined) {
        const other = allProps[constraints.lteProperty];
        if (typeof other === 'number' && Number.isFinite(other) && value > other) {
          issues.push({
            path: basePath,
            code: 'constraint-lte',
            message: `Must be <= ${constraints.lteProperty} (${other}).`,
          });
        }
      }
      if (constraints.gteProperty && allProps[constraints.gteProperty] !== undefined) {
        const other = allProps[constraints.gteProperty];
        if (typeof other === 'number' && Number.isFinite(other) && value < other) {
          issues.push({
            path: basePath,
            code: 'constraint-gte',
            message: `Must be >= ${constraints.gteProperty} (${other}).`,
          });
        }
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

/**
 * Validates a full candidate properties map against a component contract.
 * Rejects unknown properties, forbidden DOM/prototype keys, readonly/technical
 * properties, and evaluates cross-property constraints against the complete
 * candidate configuration (defaults + overrides).
 */
export function validateComponentProperties(
  rawContract: LuiComponentContract,
  props: Record<string, unknown>,
  options: ValidatePropertiesOptions = {},
): ValidationResult {
  const contract = normalizeContract(rawContract);
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(props)) {
    return {
      valid: false,
      issues: [{ path: '/properties', code: 'invalid-type', message: 'Properties must be a plain object.' }],
    };
  }

  const propMap = new Map<string, ContractProperty>();
  for (const p of contract.properties) {
    propMap.set(p.name, p);
  }

  // Build complete candidate configuration (contract defaults + candidate overrides)
  // so cross-property constraints like minWidth <= maxWidth always see all values.
  const candidate: Record<string, unknown> = {};
  for (const p of contract.properties) {
    if (p.default !== undefined) candidate[p.name] = p.default;
  }
  for (const [k, v] of Object.entries(props)) {
    if (!FORBIDDEN_KEYS.has(k)) {
      candidate[k] = v;
    }
  }

  for (const [key, value] of Object.entries(props)) {
    if (FORBIDDEN_KEYS.has(key)) {
      issues.push({
        path: `/properties/${key}`,
        code: 'forbidden-property',
        message: `Property "${key}" is forbidden in declarative configurations.`,
      });
      continue;
    }

    const def = propMap.get(key);
    if (!def) {
      const isDomInternal = DOM_INTERNAL_KEYS.has(key) || /^on[A-Za-z]/.test(key);
      issues.push({
        path: `/properties/${key}`,
        code: isDomInternal ? 'dom-internal-property' : 'unknown-property',
        message: isDomInternal
          ? `DOM internal or event-handler property "${key}" is not allowed on <${contract.identity.tagName}>.`
          : `Unknown property "${key}" is not declared in <${contract.identity.tagName}> contract.`,
      });
      continue;
    }

    if (def.readonly && !options.allowReadonly) {
      issues.push({
        path: `/properties/${key}`,
        code: 'readonly-property',
        message: `Property "${key}" is read-only and cannot be set declaratively.`,
      });
      continue;
    }

    if (def.exposure === 'technical') {
      issues.push({
        path: `/properties/${key}`,
        code: 'technical-property',
        message: `Property "${key}" is an internal technical property and cannot be set declaratively.`,
      });
      continue;
    }

    const res = validatePropertyValue(def, value, candidate);
    for (const iss of res.issues) {
      issues.push({
        path: `/properties${iss.path}`,
        code: iss.code,
        message: iss.message,
      });
    }
  }

  // Also check cross-property constraints on partner properties whose defaults
  // might be violated by an edited neighbor (e.g. changing maxWidth below default minWidth).
  for (const p of contract.properties) {
    const c = p.editor?.constraints;
    if (!c || props[p.name] !== undefined) continue;
    const touchesPartner =
      (c.lteProperty && props[c.lteProperty] !== undefined) ||
      (c.gteProperty && props[c.gteProperty] !== undefined);
    if (touchesPartner && candidate[p.name] !== undefined) {
      const res = validatePropertyValue(p, candidate[p.name], candidate);
      for (const iss of res.issues) {
        issues.push({
          path: `/properties${iss.path}`,
          code: iss.code,
          message: iss.message,
        });
      }
    }
  }

  if (options.checkRequired) {
    for (const p of contract.properties) {
      if (p.required && candidate[p.name] === undefined) {
        issues.push({
          path: `/properties/${p.name}`,
          code: 'required',
          message: `Required property "${p.name}" is missing on <${contract.identity.tagName}>.`,
        });
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

function lookupRegistry(
  registry: ContractRegistry,
  tagName: string,
): ContractRegistryEntry | undefined {
  if (registry instanceof Map) {
    return registry.get(tagName);
  }
  if (Array.isArray(registry)) {
    return registry.find((entry) => entry.contract.identity.tagName === tagName);
  }
  return (registry as Record<string, ContractRegistryEntry>)[tagName];
}

function validateSlotItems(
  parentContract: LuiComponentContract,
  slot: ContractSlot,
  slotValue: unknown,
  registry: ContractRegistry,
  options: ValidateNodeOptions,
  basePath: string,
  depth: number,
  issues: ValidationIssue[],
): void {
  const allowedContentTypes = slot.allowedContentTypes ?? [
    ...(slot.allowsText !== false ? (['text'] as const) : []),
    ...(slot.allowsElements !== false ? (['element'] as const) : []),
  ];
  const allowsText = slot.allowsText !== false && allowedContentTypes.includes('text');
  const allowsElements = slot.allowsElements !== false && allowedContentTypes.includes('element');

  let items: unknown[];
  if (typeof slotValue === 'string') {
    items = slotValue.length === 0 ? [] : [slotValue];
  } else if (Array.isArray(slotValue)) {
    items = slotValue;
  } else {
    issues.push({
      path: basePath,
      code: 'invalid-slot-value',
      message: `Slot "${slot.name || 'default'}" must be a string or an array of text/component nodes.`,
    });
    return;
  }

  const maxItems = slot.maxItems ?? (slot.cardinality === 'single' ? 1 : undefined);
  if (maxItems !== undefined && items.length > maxItems) {
    issues.push({
      path: basePath,
      code: 'slot-cardinality',
      message: `Slot "${slot.name || 'default'}" allows at most ${maxItems} item(s) (received ${items.length}).`,
    });
  }
  if (slot.minItems !== undefined && items.length < slot.minItems) {
    issues.push({
      path: basePath,
      code: 'slot-min-items',
      message: `Slot "${slot.name || 'default'}" requires at least ${slot.minItems} item(s).`,
    });
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const itemPath = `${basePath}/${i}`;

    if (typeof item === 'string') {
      if (item.length === 0) continue;
      if (!allowsText) {
        issues.push({
          path: itemPath,
          code: 'slot-text-not-allowed',
          message: `Slot "${slot.name || 'default'}" on <${parentContract.identity.tagName}> does not accept text content.`,
        });
      }
      continue;
    }

    if (!isPlainObject(item) || typeof item.tagName !== 'string') {
      issues.push({
        path: itemPath,
        code: 'invalid-slot-node',
        message: `Slot "${slot.name || 'default'}" items must be strings or declarative component nodes with a "tagName".`,
      });
      continue;
    }

    if (!allowsElements) {
      issues.push({
        path: itemPath,
        code: 'slot-elements-not-allowed',
        message: `Slot "${slot.name || 'default'}" on <${parentContract.identity.tagName}> does not accept child elements.`,
      });
      continue;
    }

    const childTag = item.tagName;
    if (slot.allowedElements && slot.allowedElements.length > 0 && !slot.allowedElements.includes(childTag)) {
      issues.push({
        path: itemPath,
        code: 'slot-element-not-allowed',
        message: `<${childTag}> is not allowed in slot "${slot.name || 'default'}" of <${parentContract.identity.tagName}>. Allowed: ${slot.allowedElements.join(', ')}.`,
      });
      continue;
    }

    const parentAllowedChildren = parentContract.editor?.compositionConstraints?.allowedChildren;
    if (
      parentAllowedChildren &&
      parentAllowedChildren.length > 0 &&
      !parentAllowedChildren.includes(childTag)
    ) {
      issues.push({
        path: itemPath,
        code: 'composition-disallowed-child',
        message: `<${parentContract.identity.tagName}> only allows children: ${parentAllowedChildren.join(', ')} (received <${childTag}>).`,
      });
      continue;
    }

    const childEntry = lookupRegistry(registry, childTag);
    if (childEntry) {
      const childAllowedParents =
        childEntry.contract.editor?.compositionConstraints?.allowedParents;
      if (
        childAllowedParents &&
        childAllowedParents.length > 0 &&
        !childAllowedParents.includes(parentContract.identity.tagName)
      ) {
        issues.push({
          path: itemPath,
          code: 'composition-disallowed-parent',
          message: `<${childTag}> requires parent in [${childAllowedParents.join(', ')}] (found <${parentContract.identity.tagName}>).`,
        });
      }
    }

    const childRes = validateNodeInternal(item, registry, options, itemPath, depth + 1);
    issues.push(...childRes.issues);
  }
}

function validateNodeInternal(
  node: unknown,
  registry: ContractRegistry,
  options: ValidateNodeOptions,
  basePath: string,
  depth: number,
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const maxDepth = options.maxDepth ?? 24;

  if (depth > maxDepth) {
    return {
      valid: false,
      issues: [
        {
          path: basePath,
          code: 'max-depth-exceeded',
          message: `Declarative tree exceeded maximum nesting depth (${maxDepth}).`,
        },
      ],
    };
  }

  if (!isPlainObject(node)) {
    return {
      valid: false,
      issues: [
        {
          path: basePath,
          code: 'invalid-node',
          message: 'Declarative component configuration must be a plain object.',
        },
      ],
    };
  }

  const allowedNodeKeys = new Set(['component', 'tagName', 'package', 'properties', 'slots', 'tokens']);
  for (const key of Object.keys(node)) {
    if (!allowedNodeKeys.has(key)) {
      issues.push({
        path: `${basePath}/${key}`,
        code: 'unknown-node-field',
        message: `Unknown top-level node field "${key}".`,
      });
    }
  }

  if (typeof node.tagName !== 'string' || !node.tagName.trim()) {
    issues.push({
      path: `${basePath}/tagName`,
      code: 'missing-tag-name',
      message: 'Declarative node requires a non-empty "tagName".',
    });
    return { valid: false, issues };
  }

  const entry = lookupRegistry(registry, node.tagName);
  if (!entry) {
    issues.push({
      path: `${basePath}/tagName`,
      code: 'unknown-component',
      message: `Component <${node.tagName}> is not registered in the manifest registry.`,
    });
    return { valid: false, issues };
  }

  if (options.requireAuthorized !== false && entry.authorized === false) {
    issues.push({
      path: `${basePath}/tagName`,
      code: 'unauthorized-component',
      message: `External component <${node.tagName}> has not been authorized for execution.`,
    });
  }

  const contract = normalizeContract(entry.contract);

  if (node.component !== undefined && node.component !== contract.identity.id) {
    issues.push({
      path: `${basePath}/component`,
      code: 'identity-mismatch',
      message: `Component id "${String(node.component)}" does not match contract "${contract.identity.id}".`,
    });
  }

  if (node.package !== undefined && node.package !== contract.identity.package) {
    issues.push({
      path: `${basePath}/package`,
      code: 'package-mismatch',
      message: `Package "${String(node.package)}" does not match contract "${contract.identity.package}".`,
    });
  }

  // Properties validation
  if (node.properties !== undefined) {
    const propRes = validateComponentProperties(
      contract,
      node.properties as Record<string, unknown>,
      { checkRequired: options.checkRequired },
    );
    for (const iss of propRes.issues) {
      issues.push({
        path: `${basePath}${iss.path}`,
        code: iss.code,
        message: iss.message,
      });
    }
  } else if (options.checkRequired) {
    const propRes = validateComponentProperties(contract, {}, { checkRequired: true });
    for (const iss of propRes.issues) {
      issues.push({
        path: `${basePath}${iss.path}`,
        code: iss.code,
        message: iss.message,
      });
    }
  }

  // Tokens validation
  if (node.tokens !== undefined) {
    if (!isPlainObject(node.tokens)) {
      issues.push({
        path: `${basePath}/tokens`,
        code: 'invalid-tokens',
        message: 'Tokens must be a plain object mapping CSS custom property names to strings.',
      });
    } else {
      const declaredTokens = new Set(contract.styles.tokens.map((t) => t.name));
      for (const [tName, tVal] of Object.entries(node.tokens)) {
        if (!tName.startsWith('--')) {
          issues.push({
            path: `${basePath}/tokens/${tName}`,
            code: 'invalid-token-name',
            message: `Token "${tName}" must start with "--".`,
          });
          continue;
        }
        if (!declaredTokens.has(tName) && !options.allowedTokens?.has(tName)) {
          issues.push({
            path: `${basePath}/tokens/${tName}`,
            code: 'unknown-token',
            message: `Token "${tName}" is not declared in <${contract.identity.tagName}> contract.`,
          });
          continue;
        }
        if (typeof tVal !== 'string' || UNSAFE_CSS_VALUE_RE.test(tVal)) {
          issues.push({
            path: `${basePath}/tokens/${tName}`,
            code: 'unsafe-token-value',
            message: `Token "${tName}" value must be a safe CSS value string.`,
          });
        }
      }
    }
  }

  // Slots validation (recursive)
  if (node.slots !== undefined) {
    if (!isPlainObject(node.slots)) {
      issues.push({
        path: `${basePath}/slots`,
        code: 'invalid-slots',
        message: 'Slots must be a plain object keyed by slot name.',
      });
    } else {
      const slotMap = new Map(contract.slots.map((s) => [s.name, s]));
      for (const [slotName, slotValue] of Object.entries(node.slots)) {
        const slotDef = slotMap.get(slotName);
        if (!slotDef) {
          issues.push({
            path: `${basePath}/slots/${slotName || 'default'}`,
            code: 'unknown-slot',
            message: `Slot "${slotName || 'default'}" is not declared on <${contract.identity.tagName}>.`,
          });
          continue;
        }
        validateSlotItems(
          contract,
          slotDef,
          slotValue,
          registry,
          options,
          `${basePath}/slots/${slotName || 'default'}`,
          depth,
          issues,
        );
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

/**
 * Recursively validates a declarative component configuration tree before
 * instantiating or mutating any live DOM preview.
 */
export function validateDeclarativeNode(
  node: unknown,
  registry: ContractRegistry,
  options: ValidateNodeOptions = {},
): ValidationResult {
  return validateNodeInternal(node, registry, options, '', 0);
}

/**
 * Builds a `Map<tagName, ContractRegistryEntry>` from a Custom Elements Manifest
 * containing `x-lui` contract extensions.
 */
export function buildRegistryFromManifest(
  manifest: {
    modules?: ReadonlyArray<{
      path?: string;
      declarations?: ReadonlyArray<{ 'x-lui'?: LuiComponentContract }>;
    }>;
  },
  options: { authorized?: boolean } = {},
): Map<string, ContractRegistryEntry> {
  const map = new Map<string, ContractRegistryEntry>();
  const authorized = options.authorized ?? true;
  for (const mod of manifest.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      const raw = decl['x-lui'];
      if (raw?.identity?.tagName) {
        map.set(raw.identity.tagName, {
          contract: normalizeContract(raw),
          authorized,
        });
      }
    }
  }
  return map;
}

export type { DeclarativeComponentNode, DeclarativeSlotNode };
