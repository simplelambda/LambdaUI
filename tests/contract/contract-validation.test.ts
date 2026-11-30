import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { LuiComponentContract } from '../../src/contract/types.js';
import {
  discoverComponentFolders,
  validateContractObject,
  validateManifest,
  validateManifestObject,
  type CemManifest,
} from '../../tooling/contract/validate-contract.js';

const root = process.cwd();

const validButtonContract = JSON.parse(
  readFileSync(resolve(root, 'contract/examples/valid/button.contract.json'), 'utf8'),
);

describe('Component Contract Schema Validation', () => {
  it('accepts all valid contract examples', () => {
    const validDir = resolve(root, 'contract/examples/valid');
    for (const file of readdirSync(validDir).filter((f) => f.endsWith('.json'))) {
      const data = JSON.parse(readFileSync(join(validDir, file), 'utf8'));
      const issues = validateContractObject(data, file);
      expect(issues, `Expected ${file} to be valid`).toEqual([]);
    }
  });

  it('rejects all invalid contract examples with readable error messages', () => {
    const invalidDir = resolve(root, 'contract/examples/invalid');
    for (const file of readdirSync(invalidDir).filter((f) => f.endsWith('.json'))) {
      const data = JSON.parse(readFileSync(join(invalidDir, file), 'utf8'));
      const issues = validateContractObject(data, file);
      expect(issues.length, `Expected ${file} to fail validation`).toBeGreaterThan(0);
    }
  });
});

describe('Manifest Coherence & Negative Validation', () => {
  it('validates the real generated custom-elements.json against all discovered components', () => {
    const expected = discoverComponentFolders(root);
    expect(expected.length).toBeGreaterThanOrEqual(7);
    const issues = validateManifest(resolve(root, 'custom-elements.json'));
    expect(issues).toEqual([]);
  });

  it('fails when manifest is empty or contains zero custom elements', () => {
    expect(validateManifestObject({ modules: [] }, { synthetic: true }).length).toBeGreaterThan(0);
    expect(
      validateManifestObject({ modules: [{ path: 'src/a.ts', declarations: [] }] }, { synthetic: true })
        .some((i) => i.message.includes('zero custom elements')),
    ).toBe(true);
  });

  it('fails when a component class is missing tagName', () => {
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [{ kind: 'class', name: 'LuiButton' }],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('missing tagName'))).toBe(true);
  });

  it('fails when a custom element is missing x-lui contract extension', () => {
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [{ kind: 'class', name: 'LuiButton', tagName: 'lui-button' }],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('Missing x-lui'))).toBe(true);
  });

  it('fails on duplicate contract id and duplicate tagName', () => {
    const decl = {
      kind: 'class',
      name: 'LuiButton',
      tagName: 'lui-button',
      members: [
        { kind: 'field', name: 'variant', default: "'solid'" },
        { kind: 'field', name: 'tone', default: "'primary'" },
        { kind: 'field', name: 'size', default: "'md'" },
        { kind: 'field', name: 'disabled', default: 'false' },
        { kind: 'field', name: 'loading', default: 'false' },
      ],
      'x-lui': validButtonContract,
    };
    const issues = validateManifestObject(
      {
        modules: [
          { path: 'a.ts', declarations: [decl] },
          { path: 'b.ts', declarations: [decl] },
        ],
      },
      { synthetic: true },
    );
    expect(issues.some((i) => i.message.includes('Duplicate contract id'))).toBe(true);
    expect(issues.some((i) => i.message.includes('Duplicate tagName'))).toBe(true);
  });

  it('fails when a contract property does not exist on the class or has a mismatched default', () => {
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [
            {
              kind: 'class',
              name: 'LuiButton',
              tagName: 'lui-button',
              members: [
                { kind: 'field', name: 'variant', default: "'ghost'" }, // mismatch vs 'solid'
                { kind: 'field', name: 'tone', default: "'primary'" },
                { kind: 'field', name: 'size', default: "'md'" },
                { kind: 'field', name: 'disabled', default: 'false' },
                // missing 'loading'
              ],
              'x-lui': validButtonContract,
            },
          ],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('Default mismatch for "variant"'))).toBe(true);
    expect(issues.some((i) => i.message.includes('Contract property "loading" was not found'))).toBe(true);
  });

  it('fails when an expected component folder is missing from the manifest', () => {
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [
            {
              kind: 'class',
              name: 'LuiButton',
              tagName: 'lui-button',
              members: [
                { kind: 'field', name: 'variant', default: "'solid'" },
                { kind: 'field', name: 'tone', default: "'primary'" },
                { kind: 'field', name: 'size', default: "'md'" },
                { kind: 'field', name: 'disabled', default: 'false' },
                { kind: 'field', name: 'loading', default: 'false' },
              ],
              'x-lui': validButtonContract,
            },
          ],
        },
      ],
    };
    const issues = validateManifestObject(m, { expectedComponents: ['button', 'select'] });
    expect(issues.some((i) => i.message.includes('Component folder "select" is not represented'))).toBe(true);
  });

  it('fails when a custom event with a typed object payload omits payloadSchema', () => {
    const badContract = {
      ...validButtonContract,
      events: [
        {
          name: 'lui-change',
          standard: false,
          description: 'Changed',
          when: 'On click',
          type: 'CustomEvent<{ value: string }>',
          bubbles: true,
          composed: true,
          cancelable: false,
          userInitiatedOnly: true,
          whenDisabledOrReadonly: 'suppressed',
        },
      ],
    };
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [
            {
              kind: 'class',
              name: 'LuiButton',
              tagName: 'lui-button',
              members: [
                { kind: 'field', name: 'variant', default: "'solid'" },
                { kind: 'field', name: 'tone', default: "'primary'" },
                { kind: 'field', name: 'size', default: "'md'" },
                { kind: 'field', name: 'disabled', default: 'false' },
                { kind: 'field', name: 'loading', default: 'false' },
              ],
              'x-lui': badContract,
            },
          ],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('missing a structured payloadSchema'))).toBe(true);
  });

  it('fails bidirectionally when a public class field is missing from the x-lui contract', () => {
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [
            {
              kind: 'class',
              name: 'LuiButton',
              tagName: 'lui-button',
              members: [
                { kind: 'field', name: 'variant', default: "'solid'" },
                { kind: 'field', name: 'tone', default: "'primary'" },
                { kind: 'field', name: 'size', default: "'md'" },
                { kind: 'field', name: 'disabled', default: 'false' },
                { kind: 'field', name: 'loading', default: 'false' },
                { kind: 'field', name: 'undocumentedProp', default: "'oops'" },
              ],
              'x-lui': validButtonContract,
            },
          ],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('Public class property "undocumentedProp"') && i.message.includes('missing from its x-lui contract'))).toBe(true);
  });

  it('fails when an editable array property lacks a JSON Schema or has a default incompatible with its schema', () => {
    const badContract: LuiComponentContract = {
      ...validButtonContract,
      properties: [
        ...validButtonContract.properties,
        { name: 'items', concept: 'content', type: 'array', description: 'Editable array without schema.', default: [], visuallyEditable: true },
        {
          name: 'tags',
          concept: 'content',
          type: 'array',
          description: 'Array whose default violates schema.',
          default: [123],
          visuallyEditable: true,
          schema: { type: 'array', items: { type: 'string' } },
        },
      ],
    };
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [
            {
              kind: 'class',
              name: 'LuiButton',
              tagName: 'lui-button',
              members: [
                { kind: 'field', name: 'variant', default: "'solid'" },
                { kind: 'field', name: 'tone', default: "'primary'" },
                { kind: 'field', name: 'size', default: "'md'" },
                { kind: 'field', name: 'disabled', default: 'false' },
                { kind: 'field', name: 'loading', default: 'false' },
                { kind: 'field', name: 'items', default: '[]' },
                { kind: 'field', name: 'tags', default: '[]' },
              ],
              'x-lui': badContract,
            },
          ],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('Editable array property "items" must provide a JSON Schema'))).toBe(true);
    expect(issues.some((i) => i.message.includes('Default value for "tags" does not satisfy its declared schema'))).toBe(true);
  });

  it('fails when a readonly property is marked visuallyEditable or a propertyGroup references an unknown property', () => {
    const badContract: LuiComponentContract = {
      ...validButtonContract,
      properties: [
        ...validButtonContract.properties,
        {
          name: 'computedWidth',
          concept: 'state',
          type: 'number',
          description: 'Readonly width mistakenly marked editable.',
          readonly: true,
          visuallyEditable: true,
        },
      ],
      editor: {
        category: 'actions',
        icon: 'sparkles',
        description: 'Button',
        propertyGroups: [{ id: 'bad', label: 'Bad', properties: ['nonExistentProp'] }],
      },
    };
    const m: CemManifest = {
      modules: [
        {
          path: 'src/components/button/lui-button.ts',
          declarations: [
            {
              kind: 'class',
              name: 'LuiButton',
              tagName: 'lui-button',
              members: [
                { kind: 'field', name: 'variant', default: "'solid'" },
                { kind: 'field', name: 'tone', default: "'primary'" },
                { kind: 'field', name: 'size', default: "'md'" },
                { kind: 'field', name: 'disabled', default: 'false' },
                { kind: 'field', name: 'loading', default: 'false' },
                { kind: 'field', name: 'computedWidth', readonly: true },
              ],
              'x-lui': badContract,
            },
          ],
        },
      ],
    };
    const issues = validateManifestObject(m, { synthetic: true });
    expect(issues.some((i) => i.message.includes('Readonly property "computedWidth" cannot also be marked visuallyEditable'))).toBe(true);
    expect(issues.some((i) => i.message.includes('Property group "bad" references unknown property "nonExistentProp"'))).toBe(true);
  });
});
