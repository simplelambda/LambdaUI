import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import contractSchema from '../../contract/schemas/lui-manifest-extension.schema.json' with { type: 'json' };
import {
  validatePropertyValue,
  validateDeclarativeNode,
} from '../../src/contract/validator.ts';
import '../../src/index.ts';
import '../shared/gallery.js';

/**
 * Purely manifest-driven generic visual inspector (v0.5.0).
 *
 * - Zero component-specific or property-name-specific logic.
 * - Zero `innerHTML` with dynamic data (100% safe DOM construction).
 * - Zero stale closures: every edit reads live state via `getVal()`.
 * - True recursive JSON Schema interpreter (`object`, `array`, `$defs`/`$ref`,
 *   optional field add/remove, `nullable`, `x-programmatic`, `x-editor`).
 * - Shares `@simplelambda/lambdaui/contract/validator` for property & recursive
 *   declarative configuration validation before modifying the live preview.
 * - Named & default slot editing + declarative child component composition.
 * - Strict separation between inspecting external metadata and authorizing code execution.
 */

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validateContractSchema = ajv.compile(contractSchema);

const catalogEl = document.getElementById('insp-catalog');
const countEl = document.getElementById('insp-count');
const filterEl = document.getElementById('insp-filter');
const loadExtBtn = document.getElementById('insp-load-ext');
const extStatusEl = document.getElementById('insp-ext-status');
const authBannerEl = document.getElementById('insp-auth-banner');
const authorizeExecBtn = document.getElementById('insp-authorize-exec');
const titleEl = document.getElementById('insp-title');
const descEl = document.getElementById('insp-desc');
const stageEl = document.getElementById('insp-stage');
const propsHost = document.getElementById('insp-props');
const readonlyHost = document.getElementById('insp-readonly');
const runtimeHost = document.getElementById('insp-runtime');
const slotsHost = document.getElementById('insp-slots');
const tokensHost = document.getElementById('insp-tokens');
const eventsEl = document.getElementById('insp-events');
const exportEl = document.getElementById('insp-export');
const importErrEl = document.getElementById('insp-import-err');
const resetBtn = document.getElementById('insp-reset');
const reconstructBtn = document.getElementById('insp-reconstruct');

/** @type {Array<{ contract: any; modulePath: string; trusted: boolean; loaded: boolean }>} */
let registry = [];
let activeEntry = null;
let activeInstance = null;
/** Declarative document config (independent of ephemeral runtime interaction state) */
let docConfig = { properties: {}, slots: {}, tokens: {} };
let runtimeState = {};
let eventLines = [];

function getValidatorRegistry() {
  const map = new Map();
  for (const entry of registry) {
    map.set(entry.contract.identity.tagName, {
      contract: entry.contract,
      authorized: entry.loaded,
    });
  }
  return map;
}

function deepClone(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}

function resolveRef(schema, rootSchema) {
  if (!schema || typeof schema !== 'object') return {};
  if (!schema.$ref || typeof schema.$ref !== 'string') return schema;
  const refPath = schema.$ref.replace(/^#\//, '').split('/');
  let cur = rootSchema;
  for (const seg of refPath) {
    cur = cur?.[seg];
  }
  return cur ? { ...cur, ...schema, $ref: undefined } : schema;
}

function logEvent(name, detail) {
  const ts = new Date().toISOString().slice(11, 19);
  const payload = detail === undefined ? '' : ` ${JSON.stringify(detail)}`;
  eventLines = [`[${ts}] ${name}${payload}`, ...eventLines].slice(0, 20);
  eventsEl.textContent = eventLines.join('\n');
}

function validatePropValue(prop, value) {
  const candidate = { ...docConfig.properties, [prop.name]: value };
  const res = validatePropertyValue(prop, value, candidate);
  return res.valid ? '' : res.issues.map((i) => i.message).join('; ');
}

function refreshRuntimeState() {
  if (!runtimeHost) return;
  runtimeHost.replaceChildren();
  const entries = Object.entries(runtimeState);
  if (entries.length === 0) return;

  const h = document.createElement('div');
  h.className = 'insp-group-title';
  h.textContent = 'Runtime State (Ephemeral)';
  runtimeHost.appendChild(h);

  for (const [k, v] of entries) {
    const row = document.createElement('div');
    row.className = 'insp-ro-row';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = k;
    const valCode = document.createElement('code');
    valCode.dataset.rtProp = k;
    valCode.textContent = typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v);
    row.append(nameSpan, valCode);
    runtimeHost.appendChild(row);
  }
}

function buildSerializableExport() {
  if (!activeEntry) return {};
  const c = activeEntry.contract;
  const props = {};
  for (const p of c.properties) {
    if (p.serializable === false || p.readonly || p.exposure === 'technical') continue;
    if (docConfig.properties[p.name] !== undefined) {
      props[p.name] = docConfig.properties[p.name];
    }
  }
  return {
    component: c.identity.id,
    tagName: c.identity.tagName,
    package: c.identity.package,
    properties: props,
    slots: docConfig.slots,
    tokens: docConfig.tokens,
  };
}

function updateExport() {
  exportEl.value = JSON.stringify(buildSerializableExport(), null, 2);
}

function refreshReadonly() {
  readonlyHost.replaceChildren();
  if (!activeEntry || !activeInstance) return;
  const roProps = activeEntry.contract.properties.filter((p) => p.readonly);
  if (roProps.length === 0) return;

  const h = document.createElement('div');
  h.className = 'insp-group-title';
  h.textContent = 'Observable (Read-only)';
  readonlyHost.appendChild(h);

  for (const p of roProps) {
    const row = document.createElement('div');
    row.className = 'insp-ro-row';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = p.label || p.name;
    const valCode = document.createElement('code');
    valCode.dataset.roProp = p.name;
    const val = activeInstance[p.name];
    const unit = p.unit ? ` ${p.unit}` : '';
    valCode.textContent = val === undefined ? '—' : `${String(val)}${unit}`;
    row.append(nameSpan, valCode);
    readonlyHost.appendChild(row);
  }
}

/**
 * Generates a minimal valid value for a JSON Schema node, populating ONLY
 * required fields (never inventing arbitrary values for absent optional fields).
 */
function createValidValueForSchema(rawSchema, rootSchema, depth = 0) {
  const schema = resolveRef(rawSchema, rootSchema);
  if (schema.default !== undefined) return deepClone(schema.default);
  if (Array.isArray(schema.enum) && schema.enum.length > 0) return schema.enum[0];
  if (schema.type === 'number' || schema.type === 'integer') {
    return schema.minimum !== undefined ? schema.minimum : 0;
  }
  if (schema.type === 'boolean') return false;
  if (schema.type === 'array') return [];
  if (schema.type === 'object') {
    const obj = {};
    const req = new Set(Array.isArray(schema.required) ? schema.required : []);
    for (const [k, def] of Object.entries(schema.properties || {})) {
      if (def['x-programmatic']) continue;
      if (req.has(k)) {
        obj[k] = depth > 4 ? '' : createValidValueForSchema(def, rootSchema, depth + 1);
      }
    }
    return obj;
  }
  return schema.minLength ? 'item' : 'value';
}

function applyDeclarativeSlotContent(hostEl, slotName, slotValue) {
  // Remove previous nodes assigned to this slot
  for (const child of Array.from(hostEl.childNodes)) {
    const isMatch =
      slotName === ''
        ? child.nodeType === Node.TEXT_NODE || (child.nodeType === Node.ELEMENT_NODE && !child.getAttribute('slot'))
        : child.nodeType === Node.ELEMENT_NODE && child.getAttribute('slot') === slotName;
    if (isMatch) child.remove();
  }

  if (typeof slotValue === 'string') {
    if (!slotValue) return;
    if (slotName === '') {
      hostEl.appendChild(document.createTextNode(slotValue));
    } else {
      const span = document.createElement('span');
      span.setAttribute('slot', slotName);
      span.textContent = slotValue;
      hostEl.appendChild(span);
    }
    return;
  }

  if (Array.isArray(slotValue)) {
    for (const item of slotValue) {
      if (typeof item === 'string') {
        if (slotName === '') {
          hostEl.appendChild(document.createTextNode(item));
        } else {
          const span = document.createElement('span');
          span.setAttribute('slot', slotName);
          span.textContent = item;
          hostEl.appendChild(span);
        }
      } else if (item && typeof item === 'object' && item.tagName) {
        const childEl = createValidatedElement(item);
        if (slotName) childEl.setAttribute('slot', slotName);
        hostEl.appendChild(childEl);
      }
    }
  }
}

function renderDeclarativeNode(node) {
  const res = validateDeclarativeNode(node, getValidatorRegistry(), { requireAuthorized: true });
  if (!res.valid) {
    throw new Error(res.issues.map((i) => `${i.path || '/'}: ${i.message}`).join(' | '));
  }
  return createValidatedElement(node);
}

function createValidatedElement(node) {
  const el = document.createElement(node.tagName);
  for (const [k, v] of Object.entries(node.properties || {})) {
    el[k] = deepClone(v);
  }
  for (const [sName, sVal] of Object.entries(node.slots || {})) {
    applyDeclarativeSlotContent(el, sName, sVal);
  }
  for (const [tName, tVal] of Object.entries(node.tokens || {})) {
    el.style.setProperty(tName, tVal);
  }
  return el;
}

function applyProperty(prop, nextValue, errEl) {
  const err = validatePropValue(prop, nextValue);
  if (errEl) errEl.textContent = err;
  if (err) return false;
  docConfig.properties[prop.name] = deepClone(nextValue);
  if (activeInstance) {
    activeInstance[prop.name] = deepClone(nextValue);
  }
  updateExport();
  requestAnimationFrame(refreshReadonly);
  return true;
}

/**
 * Recursive JSON Schema editor supporting nested objects, nested arrays,
 * `$defs`/`$ref` trees, optional field add/remove, reordering, and JSON fallback.
 * Never captures stale values: always reads live state via `getVal()`.
 */
function renderSchemaNode(rawSchema, rootSchema, getVal, setVal, pathKey, errEl) {
  const schema = resolveRef(rawSchema, rootSchema);
  const host = document.createElement('div');

  // 1. Programmatic-only field
  if (schema['x-programmatic']) {
    const note = document.createElement('div');
    note.style.fontSize = '11px';
    note.style.color = 'var(--lui-text-muted)';
    note.textContent = `${schema.title || pathKey}: programmatic JS callback (not declaratively editable)`;
    host.appendChild(note);
    return host;
  }

  // 2. Array schema
  if (schema.type === 'array') {
    const itemSchema = schema.items ? resolveRef(schema.items, rootSchema) : null;
    const isArbitraryObject =
      itemSchema && itemSchema.type === 'object' && (!itemSchema.properties || Object.keys(itemSchema.properties).length === 0);

    if (isArbitraryObject || !itemSchema) {
      const ta = document.createElement('textarea');
      ta.rows = 5;
      ta.dataset.schemaJson = pathKey;
      ta.value = JSON.stringify(Array.isArray(getVal()) ? getVal() : [], null, 2);
      ta.addEventListener('change', () => {
        try {
          const parsed = JSON.parse(ta.value);
          if (!Array.isArray(parsed)) throw new Error('Expected a JSON array.');
          setVal(parsed);
        } catch (e) {
          if (errEl) errEl.textContent = e.message;
        }
      });
      host.appendChild(ta);
      return host;
    }

    const drawArray = () => {
      host.replaceChildren();
      const arr = Array.isArray(getVal()) ? getVal() : [];

      arr.forEach((_, idx) => {
        const box = document.createElement('div');
        box.className = 'insp-nested';

        const head = document.createElement('div');
        head.className = 'insp-nested-head';
        const titleSpan = document.createElement('span');
        titleSpan.textContent = `${itemSchema.title || 'Item'} #${idx + 1}`;
        head.appendChild(titleSpan);

        const btnWrap = document.createElement('span');
        btnWrap.style.display = 'inline-flex';
        btnWrap.style.gap = '4px';

        const mkBtn = (txt, label, onClick) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'insp-mini-btn';
          b.textContent = txt;
          b.setAttribute('aria-label', label);
          b.addEventListener('click', onClick);
          return b;
        };

        if (idx > 0) {
          btnWrap.appendChild(
            mkBtn('↑', `Move item ${idx + 1} up`, () => {
              const cur = deepClone(getVal() || []);
              [cur[idx - 1], cur[idx]] = [cur[idx], cur[idx - 1]];
              if (setVal(cur)) drawArray();
            }),
          );
        }
        if (idx < arr.length - 1) {
          btnWrap.appendChild(
            mkBtn('↓', `Move item ${idx + 1} down`, () => {
              const cur = deepClone(getVal() || []);
              [cur[idx], cur[idx + 1]] = [cur[idx + 1], cur[idx]];
              if (setVal(cur)) drawArray();
            }),
          );
        }
        btnWrap.appendChild(
          mkBtn('×', `Remove item ${idx + 1}`, () => {
            const cur = deepClone(getVal() || []);
            cur.splice(idx, 1);
            if (setVal(cur)) drawArray();
          }),
        );
        head.appendChild(btnWrap);
        box.appendChild(head);

        const childEditor = renderSchemaNode(
          schema.items,
          rootSchema,
          () => (getVal() || [])[idx],
          (nextItem) => {
            const cur = deepClone(getVal() || []);
            cur[idx] = nextItem;
            return setVal(cur);
          },
          `${pathKey}.${idx}`,
          errEl,
        );
        box.appendChild(childEditor);
        host.appendChild(box);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'insp-mini-btn';
      addBtn.dataset.addArray = pathKey;
      addBtn.textContent = `+ Add ${itemSchema.title || 'item'}`;
      addBtn.addEventListener('click', () => {
        const cur = deepClone(Array.isArray(getVal()) ? getVal() : []);
        cur.push(createValidValueForSchema(schema.items, rootSchema));
        if (setVal(cur)) drawArray();
      });
      host.appendChild(addBtn);
    };

    drawArray();
    return host;
  }

  // 3. Object schema (recursive, distinguishes required vs optional fields)
  if (schema.type === 'object' && schema.properties) {
    const reqSet = new Set(Array.isArray(schema.required) ? schema.required : []);

    const drawObject = () => {
      host.replaceChildren();
      const obj = getVal() && typeof getVal() === 'object' ? getVal() : {};

      for (const [fieldKey, fieldDefRaw] of Object.entries(schema.properties)) {
        const fieldDef = resolveRef(fieldDefRaw, rootSchema);
        const isRequired = reqSet.has(fieldKey);
        const isPresent = Object.prototype.hasOwnProperty.call(obj, fieldKey);

        if (fieldDef['x-programmatic']) {
          host.appendChild(renderSchemaNode(fieldDef, rootSchema, () => undefined, () => false, `${pathKey}.${fieldKey}`, errEl));
          continue;
        }

        const fWrap = document.createElement('div');
        fWrap.className = 'insp-field';

        const fHead = document.createElement('div');
        fHead.className = 'insp-field-head';
        const lbl = document.createElement('span');
        lbl.textContent = `${fieldDef.title || fieldKey}${isRequired ? ' *' : ''}`;
        fHead.appendChild(lbl);

        if (!isRequired) {
          if (!isPresent) {
            const addOpt = document.createElement('button');
            addOpt.type = 'button';
            addOpt.className = 'insp-mini-btn';
            addOpt.dataset.addOptional = `${pathKey}.${fieldKey}`;
            addOpt.textContent = `+ Add`;
            addOpt.addEventListener('click', () => {
              const cur = deepClone(getVal() || {});
              cur[fieldKey] = createValidValueForSchema(fieldDef, rootSchema);
              if (setVal(cur)) drawObject();
            });
            fHead.appendChild(addOpt);
            fWrap.appendChild(fHead);
            host.appendChild(fWrap);
            continue;
          } else {
            const remOpt = document.createElement('button');
            remOpt.type = 'button';
            remOpt.className = 'insp-mini-btn';
            remOpt.dataset.removeOptional = `${pathKey}.${fieldKey}`;
            remOpt.textContent = 'Remove';
            remOpt.addEventListener('click', () => {
              const cur = deepClone(getVal() || {});
              delete cur[fieldKey];
              if (setVal(cur)) drawObject();
            });
            fHead.appendChild(remOpt);
          }
        }

        fWrap.appendChild(fHead);
        const childControl = renderSchemaNode(
          fieldDefRaw,
          rootSchema,
          () => (getVal() || {})[fieldKey],
          (nextFieldVal) => {
            const cur = deepClone(getVal() || {});
            cur[fieldKey] = nextFieldVal;
            return setVal(cur);
          },
          `${pathKey}.${fieldKey}`,
          errEl,
        );
        fWrap.appendChild(childControl);
        host.appendChild(fWrap);
      }
    };

    drawObject();
    return host;
  }

  // 4. Enum primitive (preserves original number/string type!)
  if (Array.isArray(schema.enum)) {
    const sel = document.createElement('select');
    sel.dataset.schemaField = pathKey;
    const curVal = getVal();
    schema.enum.forEach((optVal, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = String(optVal);
      if (optVal === curVal) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      setVal(schema.enum[Number(sel.value)]);
    });
    host.appendChild(sel);
    return host;
  }

  // 5. Boolean primitive
  if (schema.type === 'boolean') {
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.schemaField = pathKey;
    cb.checked = Boolean(getVal());
    cb.addEventListener('change', () => setVal(cb.checked));
    host.appendChild(cb);
    return host;
  }

  // 6. Number / Integer primitive
  if (schema.type === 'number' || schema.type === 'integer') {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.dataset.schemaField = pathKey;
    if (schema.minimum !== undefined) inp.min = String(schema.minimum);
    if (schema.maximum !== undefined) inp.max = String(schema.maximum);
    inp.value = getVal() !== undefined ? String(getVal()) : '';
    inp.addEventListener('input', () => {
      const parsed = inp.value === '' ? Number.NaN : Number(inp.value);
      setVal(parsed);
    });
    host.appendChild(inp);
    return host;
  }

  // 7. String primitive (respects x-editor hints like color / textarea)
  const editorHint = schema['x-editor'];
  const inp = document.createElement(editorHint === 'textarea' ? 'textarea' : 'input');
  if (editorHint !== 'textarea') {
    inp.type = editorHint === 'color' ? 'color' : 'text';
  }
  inp.dataset.schemaField = pathKey;
  inp.value = getVal() !== undefined && getVal() !== null ? String(getVal()) : '';
  inp.addEventListener('input', () => setVal(inp.value));
  host.appendChild(inp);
  return host;
}

function renderPropertyField(prop) {
  const wrap = document.createElement('div');
  wrap.className = 'insp-field';

  const head = document.createElement('div');
  head.className = 'insp-field-head';
  const id = `insp-prop-${prop.name}`;
  const lbl = document.createElement('label');
  lbl.htmlFor = id;
  lbl.textContent = prop.label || prop.name;
  const typeTag = document.createElement('span');
  typeTag.style.color = 'var(--lui-text-muted)';
  typeTag.style.fontWeight = '400';
  typeTag.textContent = prop.unit ? `${prop.type} (${prop.unit})` : prop.type;
  head.append(lbl, typeTag);
  wrap.appendChild(head);

  const errEl = document.createElement('div');
  errEl.className = 'insp-err';
  errEl.dataset.propError = prop.name;

  if ((prop.type === 'array' || prop.type === 'object') && prop.schema) {
    const schemaEditor = renderSchemaNode(
      prop.schema,
      prop.schema,
      () => docConfig.properties[prop.name],
      (nextVal) => applyProperty(prop, nextVal, errEl),
      prop.name,
      errEl,
    );
    wrap.append(schemaEditor, errEl);
    return wrap;
  }

  const currentVal = docConfig.properties[prop.name] ?? prop.default;

  if (prop.type === 'boolean') {
    const cb = document.createElement('input');
    cb.id = id;
    cb.type = 'checkbox';
    cb.checked = Boolean(currentVal);
    cb.addEventListener('change', () => applyProperty(prop, cb.checked, errEl));
    wrap.append(cb, errEl);
    return wrap;
  }

  if (prop.type === 'enum' && Array.isArray(prop.allowedValues)) {
    const sel = document.createElement('select');
    sel.id = id;
    const labels = prop.editor?.optionLabels || {};
    prop.allowedValues.forEach((val, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = labels[String(val)] || String(val);
      if (val === currentVal) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => applyProperty(prop, prop.allowedValues[Number(sel.value)], errEl));
    wrap.append(sel, errEl);
    return wrap;
  }

  if (prop.type === 'number' || prop.type === 'integer') {
    const inp = document.createElement('input');
    inp.id = id;
    inp.type = 'number';
    if (prop.min !== undefined) inp.min = String(prop.min);
    if (prop.max !== undefined) inp.max = String(prop.max);
    if (prop.step !== undefined) inp.step = String(prop.step);
    inp.value = currentVal !== undefined ? String(currentVal) : '';
    inp.addEventListener('input', () => {
      const parsed = inp.value === '' ? Number.NaN : Number(inp.value);
      applyProperty(prop, parsed, errEl);
    });
    wrap.append(inp, errEl);
    return wrap;
  }

  const control = prop.editor?.control;
  const inp = document.createElement(control === 'textarea' ? 'textarea' : 'input');
  inp.id = id;
  if (control !== 'textarea') inp.type = control === 'color' ? 'color' : 'text';
  inp.value = currentVal !== undefined && currentVal !== null ? String(currentVal) : '';
  inp.addEventListener('input', () => applyProperty(prop, inp.value, errEl));
  wrap.append(inp, errEl);
  return wrap;
}

function renderSlotsInspector(c) {
  slotsHost.replaceChildren();
  const slots = c.slots || [];
  if (slots.length === 0) return;

  const h = document.createElement('div');
  h.className = 'insp-group-title';
  h.textContent = 'Slots & Composition';
  slotsHost.appendChild(h);

  for (const s of slots) {
    const wrap = document.createElement('div');
    wrap.className = 'insp-nested';

    const head = document.createElement('div');
    head.className = 'insp-nested-head';
    const lbl = document.createElement('span');
    lbl.textContent = `${s.label || s.name || 'Default content'} (${s.name === '' ? 'default' : `slot="${s.name}"`})`;
    head.appendChild(lbl);
    wrap.appendChild(head);

    if (s.allowsText !== false) {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.dataset.slotText = s.name;
      inp.placeholder = 'Slot text content…';
      inp.value = typeof docConfig.slots[s.name] === 'string' ? docConfig.slots[s.name] : '';
      inp.addEventListener('input', () => {
        docConfig.slots[s.name] = inp.value;
        if (activeInstance) applyDeclarativeSlotContent(activeInstance, s.name, inp.value);
        updateExport();
      });
      wrap.appendChild(inp);
    }

    const slotErrEl = document.createElement('div');
    slotErrEl.className = 'insp-err';
    slotErrEl.dataset.slotErr = s.name;

    if (s.allowsElements !== false) {
      const composeRow = document.createElement('div');
      composeRow.style.display = 'flex';
      composeRow.style.gap = '4px';
      composeRow.style.marginTop = '6px';

      const sel = document.createElement('select');
      sel.dataset.slotChildSelect = s.name;
      const allowedList = Array.isArray(s.allowedElements) && s.allowedElements.length > 0 ? s.allowedElements : null;
      const candidates = registry.filter(
        (r) => r.loaded && (!allowedList || allowedList.includes(r.contract.identity.tagName)),
      );
      for (const entry of candidates) {
        const o = document.createElement('option');
        o.value = entry.contract.identity.tagName;
        o.textContent = entry.contract.identity.name;
        sel.appendChild(o);
      }

      const addChildBtn = document.createElement('button');
      addChildBtn.type = 'button';
      addChildBtn.className = 'insp-mini-btn';
      addChildBtn.dataset.slotAddChild = s.name;
      addChildBtn.textContent = '+ Insert';
      addChildBtn.addEventListener('click', () => {
        slotErrEl.textContent = '';
        const childEntry = registry.find((r) => r.contract.identity.tagName === sel.value);
        if (!childEntry) return;
        const cc = childEntry.contract;
        const childSlots = cc.editor?.defaultInsertSlots
          ? deepClone(cc.editor.defaultInsertSlots)
          : cc.editor?.defaultSlotContent
            ? { '': cc.editor.defaultSlotContent }
            : cc.slots?.some((cs) => cs.name === '' && cs.allowsText !== false)
              ? { '': cc.identity.name }
              : {};
        const childNode = {
          component: cc.identity.id,
          tagName: cc.identity.tagName,
          properties: deepClone(cc.editor?.defaultInsertProps || {}),
          slots: childSlots,
          tokens: {},
        };
        const prev = docConfig.slots[s.name];
        const nextList = Array.isArray(prev) ? [...prev, childNode] : prev ? [prev, childNode] : [childNode];
        const candidateNode = {
          component: c.identity.id,
          tagName: c.identity.tagName,
          package: c.identity.package,
          properties: docConfig.properties,
          slots: { ...docConfig.slots, [s.name]: nextList },
          tokens: docConfig.tokens,
        };
        const check = validateDeclarativeNode(candidateNode, getValidatorRegistry(), { requireAuthorized: true });
        if (!check.valid) {
          slotErrEl.textContent = check.issues.map((i) => i.message).join('; ');
          return;
        }
        docConfig.slots[s.name] = nextList;
        if (activeInstance) applyDeclarativeSlotContent(activeInstance, s.name, nextList);
        updateExport();
      });

      composeRow.append(sel, addChildBtn);
      wrap.appendChild(composeRow);
    }

    wrap.appendChild(slotErrEl);
    slotsHost.appendChild(wrap);
  }
}

function mountPreview() {
  stageEl.replaceChildren();
  activeInstance = null;
  if (!activeEntry) return;

  if (!activeEntry.loaded) {
    authBannerEl.hidden = false;
    const notice = document.createElement('div');
    notice.style.fontSize = 'var(--lui-text-sm)';
    notice.style.color = 'var(--lui-text-muted)';
    notice.textContent = `Inspecting contract metadata for <${activeEntry.contract.identity.tagName}>. Authorize module execution above to render a live preview.`;
    stageEl.appendChild(notice);
    return;
  }

  authBannerEl.hidden = true;
  const c = activeEntry.contract;
  const el = renderDeclarativeNode({
    component: c.identity.id,
    tagName: c.identity.tagName,
    package: c.identity.package,
    properties: docConfig.properties,
    slots: docConfig.slots,
    tokens: docConfig.tokens,
  });

  for (const ev of c.events || []) {
    el.addEventListener(ev.name, (e) => {
      logEvent(ev.name, e.detail);
      if (ev.updatesProperty) {
        const detailKey = ev.payloadProperty || ev.updatesProperty;
        if (ev.valueSource !== 'property' && detailKey && e.detail && detailKey in e.detail) {
          runtimeState[ev.updatesProperty] = e.detail[detailKey];
        } else {
          // Re-read live public property (e.g. lui-open / lui-close / lui-clear / lui-dismiss)
          runtimeState[ev.updatesProperty] = el[ev.updatesProperty];
        }
        refreshRuntimeState();
      }
      refreshReadonly();
    });
  }

  stageEl.appendChild(el);
  activeInstance = el;
  refreshRuntimeState();
  requestAnimationFrame(refreshReadonly);
}

function selectComponent(entry, initialConfig = null) {
  activeEntry = entry;
  const c = entry.contract;
  titleEl.textContent = `${c.identity.name} (<${c.identity.tagName}>)`;
  descEl.textContent = `${c.identity.package} · contract v${c.identity.contractVersion} · ${c.identity.description}`;
  eventLines = [];
  runtimeState = {};
  refreshRuntimeState();
  eventsEl.textContent = 'Interact with the preview to see contract-declared events…';

  if (initialConfig) {
    docConfig = {
      properties: deepClone(initialConfig.properties || {}),
      slots: deepClone(initialConfig.slots || {}),
      tokens: deepClone(initialConfig.tokens || {}),
    };
  } else {
    docConfig = { properties: {}, slots: {}, tokens: {} };
    for (const p of c.properties) {
      if (p.default !== undefined && !p.readonly && p.exposure !== 'technical' && p.serializable !== false && !p.programmaticOnly) {
        docConfig.properties[p.name] = deepClone(p.default);
      }
    }
    for (const [k, v] of Object.entries(c.editor?.defaultInsertProps || {})) {
      docConfig.properties[k] = deepClone(v);
    }
    if (c.editor?.defaultInsertSlots) {
      docConfig.slots = deepClone(c.editor.defaultInsertSlots);
    } else if (c.editor?.defaultSlotContent) {
      docConfig.slots[''] = c.editor.defaultSlotContent;
    } else if (c.slots.some((s) => s.name === '' && s.allowsText !== false)) {
      docConfig.slots[''] = c.identity.name;
    }
  }

  mountPreview();

  // Render grouped editable properties
  propsHost.replaceChildren();
  const propMap = new Map(c.properties.map((p) => [p.name, p]));
  let groups = c.editor?.propertyGroups;
  if (!groups || groups.length === 0) {
    const byGroup = new Map();
    for (const p of c.properties) {
      const g = p.group || 'general';
      const list = byGroup.get(g) || [];
      list.push(p.name);
      byGroup.set(g, list);
    }
    groups = [...byGroup.entries()].map(([id, properties]) => ({
      id,
      label: id.charAt(0).toUpperCase() + id.slice(1),
      properties,
    }));
  }

  for (const grp of groups) {
    const editable = grp.properties
      .map((name) => propMap.get(name))
      .filter((p) => p && p.visuallyEditable && !p.readonly);
    if (editable.length === 0) continue;
    const h = document.createElement('div');
    h.className = 'insp-group-title';
    h.textContent = grp.label;
    propsHost.appendChild(h);
    for (const p of editable) {
      propsHost.appendChild(renderPropertyField(p));
    }
  }

  renderSlotsInspector(c);

  // Render tokens inspector
  tokensHost.replaceChildren();
  const tokens = (c.styles?.tokens || []).filter((t) => t.localOverride !== false);
  if (tokens.length > 0) {
    const h = document.createElement('div');
    h.className = 'insp-group-title';
    h.textContent = 'Tokens';
    tokensHost.appendChild(h);
    for (const t of tokens) {
      const wrap = document.createElement('div');
      wrap.className = 'insp-field';
      const head = document.createElement('div');
      head.className = 'insp-field-head';
      const lbl = document.createElement('span');
      lbl.textContent = t.label || t.name;
      const code = document.createElement('code');
      code.style.fontWeight = '400';
      code.textContent = t.name;
      head.append(lbl, code);

      const inp = document.createElement('input');
      inp.type = 'text';
      inp.dataset.tokenName = t.name;
      inp.placeholder = t.default || 'CSS value or token…';
      inp.value = docConfig.tokens[t.name] || '';
      inp.addEventListener('input', () => {
        if (inp.value.trim()) {
          docConfig.tokens[t.name] = inp.value.trim();
          activeInstance?.style.setProperty(t.name, inp.value.trim());
        } else {
          delete docConfig.tokens[t.name];
          activeInstance?.style.removeProperty(t.name);
        }
        updateExport();
      });
      wrap.append(head, inp);
      tokensHost.appendChild(wrap);
    }
  }

  renderCatalog();
  updateExport();
}

function renderCatalog() {
  const q = (filterEl.value || '').trim().toLowerCase();
  const visible = registry.filter(
    (e) =>
      !q ||
      e.contract.identity.name.toLowerCase().includes(q) ||
      e.contract.identity.tagName.toLowerCase().includes(q) ||
      e.contract.identity.category.toLowerCase().includes(q),
  );
  countEl.textContent = String(visible.length);
  catalogEl.replaceChildren();
  for (const entry of visible) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'insp-cat-btn';
    btn.dataset.tag = entry.contract.identity.tagName;
    btn.setAttribute('aria-current', activeEntry === entry ? 'true' : 'false');
    const nSpan = document.createElement('span');
    nSpan.textContent = entry.contract.identity.name;
    const cSpan = document.createElement('span');
    cSpan.style.fontSize = '11px';
    cSpan.style.opacity = '0.7';
    cSpan.textContent = entry.contract.identity.category;
    btn.append(nSpan, cSpan);
    btn.addEventListener('click', () => selectComponent(entry));
    catalogEl.appendChild(btn);
  }
}

async function registerManifestUrl(url, trusted) {
  extStatusEl.textContent = '';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch manifest ${url}`);
  const manifest = await res.json();
  let firstAdded = null;
  for (const mod of manifest.modules || []) {
    for (const decl of mod.declarations || []) {
      const contract = decl['x-lui'];
      if (!contract) continue;
      if (!validateContractSchema(contract)) {
        const msg = validateContractSchema.errors?.[0]?.message || 'invalid contract';
        throw new Error(`Manifest validation failed for ${decl.tagName || 'unknown'}: ${msg}`);
      }
      if (registry.some((r) => r.contract.identity.tagName === contract.identity.tagName)) continue;
      const entry = {
        contract,
        modulePath: mod.path,
        trusted,
        loaded: trusted,
      };
      registry.push(entry);
      if (!firstAdded) firstAdded = entry;
    }
  }
  registry.sort((a, b) => a.contract.identity.name.localeCompare(b.contract.identity.name));
  renderCatalog();
  return firstAdded;
}

filterEl.addEventListener('input', renderCatalog);
resetBtn.addEventListener('click', () => {
  if (activeEntry) selectComponent(activeEntry);
});

reconstructBtn.addEventListener('click', () => {
  importErrEl.textContent = '';
  try {
    const parsed = JSON.parse(exportEl.value);
    // Validate the entire declarative tree recursively BEFORE mutating the existing preview.
    const validation = validateDeclarativeNode(parsed, getValidatorRegistry(), {
      requireAuthorized: true,
    });
    if (!validation.valid) {
      throw new Error(validation.issues.map((i) => `${i.path || '/'} [${i.code}]: ${i.message}`).join(' | '));
    }
    const entry = registry.find((r) => r.contract.identity.tagName === parsed.tagName);
    if (!entry) throw new Error(`Unknown component "${parsed.tagName}".`);
    selectComponent(entry, parsed);
  } catch (e) {
    importErrEl.textContent = e.message;
  }
});

loadExtBtn.addEventListener('click', async () => {
  try {
    const added = await registerManifestUrl('/examples/external-component/acme-manifest.json', false);
    if (added) selectComponent(added);
  } catch (e) {
    extStatusEl.textContent = e.message;
  }
});

authorizeExecBtn.addEventListener('click', async () => {
  if (!activeEntry || activeEntry.loaded) return;
  if (activeEntry.modulePath) {
    await import(/* @vite-ignore */ activeEntry.modulePath);
  }
  activeEntry.loaded = true;
  mountPreview();
});

await registerManifestUrl('/dist/custom-elements.json', true);
const initialTag = new URLSearchParams(window.location.search).get('tag') || 'lui-button';
const initial = registry.find((r) => r.contract.identity.tagName === initialTag) || registry[0];
if (initial) selectComponent(initial);
