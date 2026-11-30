import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  buildRegistryFromManifest,
  validateComponentProperties,
  validateDeclarativeNode,
  validatePropertyValue,
} from '../../src/contract/validator.js';
import type { ContractProperty } from '../../src/contract/types.js';

const manifest = JSON.parse(
  readFileSync(resolve(process.cwd(), 'dist/custom-elements.json'), 'utf8'),
);
const registry = buildRegistryFromManifest(manifest, { authorized: true });

function getContract(tagName: string) {
  const entry = registry.get(tagName);
  if (!entry) throw new Error(`Missing contract for ${tagName}`);
  return entry.contract;
}

describe('Public Contract Validator (@simplelambda/lambdaui/contract/validator)', () => {
  describe('Regression tests for reproduced validatePropertyValue bugs', () => {
    it('rejects string "false" for boolean Button.disabled', () => {
      const btn = getContract('lui-button');
      const disabledProp = btn.properties.find((p) => p.name === 'disabled')!;
      const res = validatePropertyValue(disabledProp, 'false');
      expect(res.valid).toBe(false);
      expect(res.issues[0]?.code).toBe('invalid-type');
      expect(validatePropertyValue(disabledProp, false).valid).toBe(true);
    });

    it('rejects object for string Input.placeholder', () => {
      const input = getContract('lui-input');
      const placeholderProp = input.properties.find((p) => p.name === 'placeholder')!;
      const res = validatePropertyValue(placeholderProp, { nested: 'bad' });
      expect(res.valid).toBe(false);
      expect(res.issues[0]?.code).toBe('invalid-type');
      expect(validatePropertyValue(placeholderProp, 'Type here…').valid).toBe(true);
    });

    it('rejects duplicate uniqueItemKey in CycleButton.options', () => {
      const cb = getContract('lui-cycle-button');
      const optionsProp = cb.properties.find((p) => p.name === 'options')!;
      const dup = [
        { value: 'auto', icon: 'sparkles', label: 'Auto' },
        { value: 'auto', icon: 'sun', label: 'Duplicate Auto' },
      ];
      const res = validatePropertyValue(optionsProp, dup);
      expect(res.valid).toBe(false);
      expect(res.issues.some((i) => i.code === 'duplicate-item-key')).toBe(true);

      const unique = [
        { value: 'auto', icon: 'sparkles', label: 'Auto' },
        { value: 'light', icon: 'sun', label: 'Light' },
      ];
      expect(validatePropertyValue(optionsProp, unique).valid).toBe(true);
    });

    it('rejects values when JSON Schema has a broken/unresolvable $ref', () => {
      const brokenProp: ContractProperty = {
        name: 'items',
        concept: 'content',
        type: 'array',
        description: 'Broken schema test.',
        schema: {
          type: 'array',
          items: { $ref: '#/$defs/DoesNotExist' },
        },
      };
      const res = validatePropertyValue(brokenProp, [{ id: '1' }]);
      expect(res.valid).toBe(false);
      expect(res.issues.some((i) => i.code === 'invalid-schema')).toBe(true);
    });
  });

  describe('Types, constraints, nulls, required, and cross-property checks', () => {
    it('enforces nullable, required, enum, min/max, integer, and cross-property constraints', () => {
      const numProp: ContractProperty = {
        name: 'count',
        concept: 'config',
        type: 'integer',
        description: 'Integer count.',
        min: 1,
        max: 10,
        required: true,
        nullable: false,
      };
      expect(validatePropertyValue(numProp, undefined).valid).toBe(false);
      expect(validatePropertyValue(numProp, null).valid).toBe(false);
      expect(validatePropertyValue(numProp, 3.5).valid).toBe(false);
      expect(validatePropertyValue(numProp, 0).valid).toBe(false);
      expect(validatePropertyValue(numProp, 11).valid).toBe(false);
      expect(validatePropertyValue(numProp, 5).valid).toBe(true);

      const nullableProp: ContractProperty = { ...numProp, nullable: true };
      expect(validatePropertyValue(nullableProp, null).valid).toBe(true);

      // Cross-property constraint on full candidate configuration (Sidebar minWidth <= maxWidth)
      const sidebar = getContract('lui-sidebar');
      const badCandidate = validateComponentProperties(sidebar, { minWidth: 500, maxWidth: 300 });
      expect(badCandidate.valid).toBe(false);
      expect(badCandidate.issues.some((i) => i.code === 'constraint-lte')).toBe(true);

      // Changing maxWidth alone below default minWidth (180) must also fail
      const badPartial = validateComponentProperties(sidebar, { maxWidth: 150 });
      expect(badPartial.valid).toBe(false);
      expect(badPartial.issues.some((i) => i.code === 'constraint-lte' || i.code === 'constraint-gte')).toBe(true);
    });

    it('rejects non-serializable callbacks and x-programmatic fields', () => {
      const dt = getContract('lui-data-table');
      const colsProp = dt.properties.find((p) => p.name === 'columns')!;
      const withFn = validatePropertyValue(colsProp, [
        { key: 'name', label: 'Name', render: () => 'x' },
      ]);
      expect(withFn.valid).toBe(false);

      const withProgrammaticString = validatePropertyValue(colsProp, [
        { key: 'name', label: 'Name', render: '() => alert(1)' },
      ]);
      expect(withProgrammaticString.valid).toBe(false);
      expect(withProgrammaticString.issues.some((i) => i.code === 'programmatic-field')).toBe(true);
    });
  });

  describe('Recursive declarative node validation', () => {
    it('rejects unknown properties, DOM internals, readonly, and technical properties', () => {
      const btnBad = validateDeclarativeNode(
        {
          tagName: 'lui-button',
          properties: {
            unknownProp: 'x',
            innerHTML: '<img onerror=alert(1)>',
            onclick: 'alert(1)',
          },
        },
        registry,
      );
      expect(btnBad.valid).toBe(false);
      expect(btnBad.issues.some((i) => i.code === 'unknown-property')).toBe(true);
      expect(btnBad.issues.some((i) => i.code === 'forbidden-property')).toBe(true);
      expect(btnBad.issues.some((i) => i.code === 'dom-internal-property')).toBe(true);

      const roBad = validateDeclarativeNode(
        { tagName: 'lui-sidebar', properties: { width: 300 } },
        registry,
      );
      expect(roBad.valid).toBe(false);
      expect(roBad.issues.some((i) => i.code === 'readonly-property')).toBe(true);

      const techBad = validateDeclarativeNode(
        { tagName: 'lui-radio', properties: { tabIndexValue: 0 } },
        registry,
      );
      expect(techBad.valid).toBe(false);
      expect(techBad.issues.some((i) => i.code === 'technical-property')).toBe(true);
    });

    it('enforces structured slot semantics and composition constraints', () => {
      // Tabs default slot rejects plain text
      const tabsWithText = validateDeclarativeNode(
        { tagName: 'lui-tabs', slots: { '': 'Plain text not allowed' } },
        registry,
      );
      expect(tabsWithText.valid).toBe(false);
      expect(tabsWithText.issues.some((i) => i.code === 'slot-text-not-allowed')).toBe(true);

      // Tabs default slot rejects incompatible component (<lui-button>)
      const tabsWithButton = validateDeclarativeNode(
        { tagName: 'lui-tabs', slots: { '': [{ tagName: 'lui-button' }] } },
        registry,
      );
      expect(tabsWithButton.valid).toBe(false);
      expect(tabsWithButton.issues.some((i) => i.code === 'slot-element-not-allowed')).toBe(true);

      // Tabs default slot accepts <lui-tab-panel>
      const tabsValid = validateDeclarativeNode(
        {
          tagName: 'lui-tabs',
          properties: { value: 'a' },
          slots: {
            '': [
              { tagName: 'lui-tab-panel', properties: { value: 'a', label: 'A' }, slots: { '': 'Content A' } },
              { tagName: 'lui-tab-panel', properties: { value: 'b', label: 'B' }, slots: { '': 'Content B' } },
            ],
          },
        },
        registry,
      );
      expect(tabsValid.valid).toBe(true);

      // Composition constraint: <lui-tab-panel> cannot be placed inside <lui-card>
      const panelInCard = validateDeclarativeNode(
        { tagName: 'lui-card', slots: { '': [{ tagName: 'lui-tab-panel', properties: { value: 'a', label: 'A' } }] } },
        registry,
      );
      expect(panelInCard.valid).toBe(false);
      expect(panelInCard.issues.some((i) => i.code === 'composition-disallowed-parent')).toBe(true);

      // Single cardinality slot: Tooltip rejects 2 children
      const tooltipTooMany = validateDeclarativeNode(
        {
          tagName: 'lui-tooltip',
          slots: { '': [{ tagName: 'lui-button' }, { tagName: 'lui-button' }] },
        },
        registry,
      );
      expect(tooltipTooMany.valid).toBe(false);
      expect(tooltipTooMany.issues.some((i) => i.code === 'slot-cardinality')).toBe(true);
    });

    it('rejects nested invalid child properties, unsafe tokens, and unauthorized external components', () => {
      const nestedInvalid = validateDeclarativeNode(
        {
          tagName: 'lui-tabs',
          slots: {
            '': [{ tagName: 'lui-tab-panel', properties: { disabled: 'false' } }],
          },
        },
        registry,
      );
      expect(nestedInvalid.valid).toBe(false);
      expect(nestedInvalid.issues[0]?.path).toContain('/slots/default/0/properties/disabled');

      const unsafeToken = validateDeclarativeNode(
        {
          tagName: 'lui-button',
          tokens: { '--lui-accent': 'red; background: url(javascript:alert(1))' },
        },
        registry,
      );
      expect(unsafeToken.valid).toBe(false);
      expect(unsafeToken.issues.some((i) => i.code === 'unsafe-token-value')).toBe(true);

      const extReg = new Map(registry);
      extReg.set('acme-widget', {
        contract: getContract('lui-button'),
        authorized: false,
      });
      const unauth = validateDeclarativeNode({ tagName: 'acme-widget' }, extReg, {
        requireAuthorized: true,
      });
      expect(unauth.valid).toBe(false);
      expect(unauth.issues.some((i) => i.code === 'unauthorized-component')).toBe(true);
    });
  });
});
