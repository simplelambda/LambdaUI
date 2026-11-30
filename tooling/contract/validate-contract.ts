import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ts from 'typescript';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import type { LuiComponentContract } from '../../src/contract/types.js';
import {
  buildRegistryFromManifest,
  validateDeclarativeNode,
} from '../../src/contract/validator.js';

export interface CemMember {
  kind?: string;
  name?: string;
  privacy?: string;
  static?: boolean;
  readonly?: boolean;
  default?: string;
}

export interface CemDeclaration {
  kind?: string;
  name?: string;
  tagName?: string;
  customElement?: boolean;
  superclass?: { name?: string };
  members?: CemMember[];
  'x-lui'?: LuiComponentContract;
}

export interface CemManifest {
  modules?: Array<{
    path?: string;
    declarations?: CemDeclaration[];
  }>;
}

export interface ValidationIssue {
  source: string;
  message: string;
}

export interface ManifestValidationOptions {
  root?: string;
  /** When provided, overrides auto-discovery of component folders from `src/components`. */
  expectedComponents?: string[];
  /** Skip filesystem checks (useful for pure unit tests with synthetic manifests). */
  synthetic?: boolean;
}

const FORM_CONTROL_INHERITED_FIELDS = new Set(['name', 'disabled', 'required', 'invalid']);
const FORM_CONTROL_INHERITED_METHODS = new Set(['checkValidity', 'reportValidity']);
const IGNORED_DOM_OR_LIT_FIELDS = new Set([
  'styles',
  'shadowRootOptions',
  'formAssociated',
  'properties',
  'elementStyles',
]);

/** Extracts public `@property` fields and public getters from a component TS file via TypeScript AST. */
function extractAstPublicProperties(sourceText: string, fileName: string): Set<string> {
  const props = new Set<string>();
  const sf = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.ES2022, true);
  const visit = (node: ts.Node) => {
    if (ts.isClassDeclaration(node)) {
      for (const member of node.members) {
        const mods = ts.canHaveModifiers(member) ? ts.getModifiers(member) : undefined;
        const isPrivateOrProtected = mods?.some(
          (m) =>
            m.kind === ts.SyntaxKind.PrivateKeyword ||
            m.kind === ts.SyntaxKind.ProtectedKeyword ||
            m.kind === ts.SyntaxKind.StaticKeyword,
        );
        if (isPrivateOrProtected) continue;

        if (ts.isPropertyDeclaration(member) && ts.isIdentifier(member.name)) {
          const decorators = ts.canHaveDecorators(member) ? ts.getDecorators(member) : undefined;
          const isLitProperty = decorators?.some(
            (d) =>
              ts.isCallExpression(d.expression) &&
              ts.isIdentifier(d.expression.expression) &&
              d.expression.expression.text === 'property',
          );
          if (isLitProperty && !member.name.text.startsWith('_')) {
            props.add(member.name.text);
          }
        } else if (ts.isGetAccessorDeclaration(member) && ts.isIdentifier(member.name)) {
          const name = member.name.text;
          if (!name.startsWith('_') && !IGNORED_DOM_OR_LIT_FIELDS.has(name)) {
            props.add(name);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return props;
}

const defaultRoot = process.cwd();
const schemaPath = resolve(defaultRoot, 'contract/schemas/lui-manifest-extension.schema.json');
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

export function validateContractObject(
  contract: unknown,
  source: string,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ok = validateSchema(contract);
  if (!ok && validateSchema.errors) {
    for (const err of validateSchema.errors) {
      issues.push({
        source,
        message: `${err.instancePath || '/'} ${err.message ?? 'schema error'}`,
      });
    }
  }
  return issues;
}

function parseLiteralDefault(raw: string | undefined): unknown {
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === '[]') return [];
  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1);
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return undefined;
}

export function discoverComponentFolders(root: string): string[] {
  const componentsDir = resolve(root, 'src/components');
  if (!existsSync(componentsDir)) return [];
  return readdirSync(componentsDir)
    .filter((name) => statSync(join(componentsDir, name)).isDirectory())
    .sort();
}

export function validateManifestObject(
  manifest: CemManifest,
  options: ManifestValidationOptions = {},
): ValidationIssue[] {
  const root = options.root ?? defaultRoot;
  const synthetic = options.synthetic ?? false;
  const issues: ValidationIssue[] = [];

  if (!manifest.modules || manifest.modules.length === 0) {
    return [{ source: 'custom-elements.json', message: 'Manifest contains zero modules.' }];
  }

  const seenIds = new Set<string>();
  const seenTags = new Set<string>();
  const seenFolders = new Set<string>();
  let customElementCount = 0;

  const tokensCssPath = resolve(root, 'src/styles/lambdaui.css');
  const tokensCss = !synthetic && existsSync(tokensCssPath) ? readFileSync(tokensCssPath, 'utf8') : '';

  const pkgPath = resolve(root, 'package.json');
  const pkg = !synthetic && existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : null;
  const rootIndexPath = resolve(root, 'src/index.ts');
  const rootIndex = !synthetic && existsSync(rootIndexPath) ? readFileSync(rootIndexPath, 'utf8') : '';

  for (const mod of manifest.modules) {
    const fileSource = mod.path ?? 'unknown-module';
    const fullFilePath = !synthetic && mod.path ? resolve(root, mod.path) : '';
    const fileText = fullFilePath && existsSync(fullFilePath) ? readFileSync(fullFilePath, 'utf8') : '';

    const classDecls = (mod.declarations ?? []).filter((d) => d.kind === 'class');
    for (const decl of classDecls) {
      if (!decl.tagName) {
        issues.push({
          source: `${fileSource} (${decl.name ?? 'unknown'})`,
          message: `Component class "${decl.name}" is missing tagName in custom-elements.json.`,
        });
        continue;
      }

      customElementCount += 1;

      const folderMatch = /^src\/components\/([^/]+)\//.exec(fileSource);
      if (folderMatch?.[1]) {
        seenFolders.add(folderMatch[1]);
      }

      const contract = decl['x-lui'];
      if (!contract) {
        issues.push({
          source: `${fileSource} (${decl.tagName})`,
          message: `Missing x-lui contract extension for custom element <${decl.tagName}>.`,
        });
        continue;
      }

      issues.push(...validateContractObject(contract, `${fileSource} (${decl.tagName})`));

      if (contract.identity) {
        const { id, tagName, entrypoint } = contract.identity;
        if (seenIds.has(id)) {
          issues.push({ source: fileSource, message: `Duplicate contract id "${id}".` });
        }
        seenIds.add(id);

        if (seenTags.has(tagName)) {
          issues.push({ source: fileSource, message: `Duplicate tagName "${tagName}".` });
        }
        seenTags.add(tagName);

        if (tagName !== decl.tagName) {
          issues.push({
            source: fileSource,
            message: `Contract tagName "${tagName}" does not match class tagName "${decl.tagName}".`,
          });
        }

        if (contract.identity.package === '@simplelambda/lambdaui' && !tagName.startsWith('lui-')) {
          issues.push({
            source: fileSource,
            message: `First-party component "${tagName}" must start with "lui-".`,
          });
        }

        // Verify package.json export coverage for first-party entrypoint
        if (!synthetic && pkg?.exports && entrypoint.startsWith('@simplelambda/lambdaui/')) {
          const subpath = `./${entrypoint.slice('@simplelambda/lambdaui/'.length)}`;
          const hasExplicit = subpath in pkg.exports;
          const hasWildcard = './*' in pkg.exports;
          if (!hasExplicit && !hasWildcard) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Entrypoint "${entrypoint}" is not exported by package.json.`,
            });
          }
          // If dist library has been built, verify the built entrypoint actually exists
          if (existsSync(resolve(root, 'dist/index.js')) && folderMatch?.[1]) {
            const builtEntry = resolve(root, 'dist/components', folderMatch[1], 'index.js');
            if (!existsSync(builtEntry)) {
              issues.push({
                source: `${fileSource} (${decl.tagName})`,
                message: `Built entrypoint missing at dist/components/${folderMatch[1]}/index.js.`,
              });
            }
          }
        }
      }

      const isFormControl = decl.superclass?.name === 'LuiFormControl';
      const fieldMap = new Map<string, CemMember>();
      const classMethods = new Set<string>();

      for (const m of decl.members ?? []) {
        if (!m.name || m.privacy === 'private') continue;
        if (m.kind === 'field') fieldMap.set(m.name, m);
        if (m.kind === 'method') classMethods.add(m.name);
      }
      if (isFormControl) {
        for (const f of FORM_CONTROL_INHERITED_FIELDS) {
          if (!fieldMap.has(f)) fieldMap.set(f, { kind: 'field', name: f });
        }
        for (const m of FORM_CONTROL_INHERITED_METHODS) classMethods.add(m);
      }

      const contractPropNames = new Set<string>();
      for (const prop of contract.properties ?? []) {
        if (contractPropNames.has(prop.name)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Duplicate contract property "${prop.name}".`,
          });
        }
        contractPropNames.add(prop.name);

        const member = fieldMap.get(prop.name);
        if (!member && !fileText.includes(`get ${prop.name}(`)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Contract property "${prop.name}" was not found on class ${decl.name}.`,
          });
        } else if (member && member.default !== undefined && prop.default !== undefined) {
          const parsedInit = parseLiteralDefault(member.default);
          if (parsedInit !== undefined) {
            const matches =
              Array.isArray(parsedInit) && Array.isArray(prop.default)
                ? parsedInit.length === prop.default.length
                : parsedInit === prop.default;
            if (!matches) {
              issues.push({
                source: `${fileSource} (${decl.tagName})`,
                message: `Default mismatch for "${prop.name}": contract declares ${JSON.stringify(prop.default)}, class initializes ${member.default}.`,
              });
            }
          }
        }

        if (prop.type === 'enum' && (!prop.allowedValues || prop.allowedValues.length === 0)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Enum property "${prop.name}" must declare allowedValues.`,
          });
        }

        // Readonly vs editable/mutable coherence
        if (prop.readonly === true && prop.visuallyEditable === true) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Readonly property "${prop.name}" cannot also be marked visuallyEditable: true.`,
          });
        }
        if (prop.readonly === true && prop.mutableAtRuntime === true) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Readonly property "${prop.name}" cannot also be marked mutableAtRuntime: true.`,
          });
        }

        // Structured array/object properties that are visually editable MUST provide a JSON Schema
        const isEditableStructured =
          (prop.type === 'array' || prop.type === 'object') &&
          prop.visuallyEditable !== false &&
          prop.exposure !== 'technical' &&
          prop.programmaticOnly !== true;
        if (isEditableStructured && (!prop.schema || Object.keys(prop.schema).length === 0)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Editable ${prop.type} property "${prop.name}" must provide a JSON Schema in "schema".`,
          });
        }

        // Validate default value against property schema when both are present
        if (prop.schema && prop.default !== undefined) {
          try {
            const validatePropDefault = ajv.compile(prop.schema);
            if (!validatePropDefault(prop.default)) {
              issues.push({
                source: `${fileSource} (${decl.tagName})`,
                message: `Default value for "${prop.name}" does not satisfy its declared schema.`,
              });
            }
          } catch (err) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Invalid JSON Schema on property "${prop.name}": ${(err as Error).message}`,
            });
          }
        }
      }

      // Bidirectional check (Implementation -> Contract): every public non-static class field / AST getter must be in contract
      for (const m of decl.members ?? []) {
        if (m.kind !== 'field' || !m.name) continue;
        if (m.privacy === 'private' || m.privacy === 'protected' || m.static) continue;
        if (m.name.startsWith('_') || IGNORED_DOM_OR_LIT_FIELDS.has(m.name)) continue;
        if (!contractPropNames.has(m.name)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Public class property "${m.name}" on ${decl.name} is missing from its x-lui contract.`,
          });
        }
      }
      if (fileText) {
        for (const astProp of extractAstPublicProperties(fileText, fileSource)) {
          if (!contractPropNames.has(astProp)) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Public AST property/getter "${astProp}" on ${decl.name} is missing from its x-lui contract.`,
            });
          }
        }
      }

      // Validate editor.propertyGroups and cross-property constraints reference existing contract properties
      for (const grp of contract.editor?.propertyGroups ?? []) {
        for (const refName of grp.properties) {
          if (!contractPropNames.has(refName)) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Property group "${grp.id}" references unknown property "${refName}".`,
            });
          }
        }
      }
      for (const prop of contract.properties ?? []) {
        const c = prop.editor?.constraints;
        if (c?.lteProperty && !contractPropNames.has(c.lteProperty)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Constraint lteProperty on "${prop.name}" references unknown property "${c.lteProperty}".`,
          });
        }
        if (c?.gteProperty && !contractPropNames.has(c.gteProperty)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Constraint gteProperty on "${prop.name}" references unknown property "${c.gteProperty}".`,
          });
        }
      }

      // Validate editor.defaultInsertProps against declared property definitions and JSON Schemas
      const propByName = new Map((contract.properties ?? []).map((p) => [p.name, p]));
      for (const [insKey, insVal] of Object.entries(contract.editor?.defaultInsertProps ?? {})) {
        const pDef = propByName.get(insKey);
        if (!pDef) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `defaultInsertProps references unknown property "${insKey}".`,
          });
          continue;
        }
        if (pDef.readonly) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `defaultInsertProps cannot set readonly property "${insKey}".`,
          });
        }
        if (pDef.type === 'enum' && pDef.allowedValues && !pDef.allowedValues.includes(insVal as string | number)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `defaultInsertProps.${insKey} (${JSON.stringify(insVal)}) is not in allowedValues.`,
          });
        }
        if (pDef.schema) {
          try {
            const check = ajv.compile(pDef.schema);
            if (!check(insVal)) {
              issues.push({
                source: `${fileSource} (${decl.tagName})`,
                message: `defaultInsertProps.${insKey} does not satisfy its declared JSON Schema.`,
              });
            }
          } catch {
            // schema error already reported above
          }
        }
      }

      // Validate event updatesProperty & payloadProperty consistency
      for (const ev of contract.events ?? []) {
        if (ev.updatesProperty && !contractPropNames.has(ev.updatesProperty)) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Event "${ev.name}" updatesProperty "${ev.updatesProperty}" does not exist in contract properties.`,
          });
        }
        if (ev.payloadProperty && ev.payloadSchema && typeof ev.payloadSchema.properties === 'object' && ev.payloadSchema.properties) {
          if (!(ev.payloadProperty in (ev.payloadSchema.properties as Record<string, unknown>))) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Event "${ev.name}" payloadProperty "${ev.payloadProperty}" is missing from payloadSchema.properties.`,
            });
          }
        }
      }

      for (const method of contract.methods ?? []) {
        if (!classMethods.has(method.name) && method.name !== 'focus' && method.name !== 'blur') {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Contract method "${method.name}" was not found on class ${decl.name}.`,
          });
        }
      }

      // Enforce structured payloadSchema on custom events carrying a payload
      for (const ev of contract.events ?? []) {
        if (
          !ev.standard &&
          ev.type &&
          ev.type.includes('{') &&
          (!ev.payloadSchema || Object.keys(ev.payloadSchema).length === 0)
        ) {
          issues.push({
            source: `${fileSource} (${decl.tagName})`,
            message: `Custom event "${ev.name}" declares a typed payload (${ev.type}) but is missing a structured payloadSchema.`,
          });
        }
      }

      if (fileText) {
        for (const slot of contract.slots ?? []) {
          if (slot.name === '') {
            if (!/<slot(?:\s|>)/.test(fileText)) {
              issues.push({
                source: `${fileSource} (${decl.tagName})`,
                message: `Declared default slot not found in template of ${decl.tagName}.`,
              });
            }
          } else {
            const slotRe = new RegExp(`<slot\\s+[^>]*name=["']${slot.name}["']`);
            if (!slotRe.test(fileText)) {
              issues.push({
                source: `${fileSource} (${decl.tagName})`,
                message: `Declared named slot "${slot.name}" not found in template of ${decl.tagName}.`,
              });
            }
          }
        }

        for (const part of contract.styles?.parts ?? []) {
          const partRegex = new RegExp(`part=["'][^"']*\\b${part.name}\\b[^"']*["']`);
          if (!partRegex.test(fileText)) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Declared CSS part "${part.name}" not found in template of ${decl.tagName}.`,
            });
          }
        }
      }

      if (tokensCss) {
        for (const token of contract.styles?.tokens ?? []) {
          if (
            (token.layer === 'global' || token.layer === 'semantic') &&
            !tokensCss.includes(token.name)
          ) {
            issues.push({
              source: `${fileSource} (${decl.tagName})`,
              message: `Referenced ${token.layer} token "${token.name}" does not exist in lambdaui.css.`,
            });
          }
        }
      }
    }
  }

  if (customElementCount === 0) {
    issues.push({
      source: 'custom-elements.json',
      message: 'Manifest contains zero custom elements. Refusing to pass empty validation.',
    });
  }

  // Recursively validate every component's declarative insertion preset
  // (defaultInsertProps + defaultInsertSlots / defaultSlotContent) and slot defaultNodes
  // against the full manifest registry using the public contract validator.
  const registry = buildRegistryFromManifest(manifest, { authorized: true });
  for (const [tagName, entry] of registry.entries()) {
    const c = entry.contract;
    const hasInsertProps = c.editor?.defaultInsertProps && Object.keys(c.editor.defaultInsertProps).length > 0;
    const hasInsertSlots = c.editor?.defaultInsertSlots && Object.keys(c.editor.defaultInsertSlots).length > 0;
    const hasSlotContent = Boolean(c.editor?.defaultSlotContent);

    if (hasInsertProps || hasInsertSlots || hasSlotContent) {
      const presetSlots: Record<string, unknown> = {
        ...(c.editor?.defaultSlotContent ? { '': c.editor.defaultSlotContent } : {}),
        ...(c.editor?.defaultInsertSlots ?? {}),
      };
      const presetNode = {
        component: c.identity.id,
        tagName,
        package: c.identity.package,
        properties: c.editor?.defaultInsertProps ?? {},
        ...(Object.keys(presetSlots).length > 0 ? { slots: presetSlots } : {}),
      };
      const res = validateDeclarativeNode(presetNode, registry, { requireAuthorized: true });
      for (const iss of res.issues) {
        issues.push({
          source: `preset (${tagName})`,
          message: `${iss.path || '/'} [${iss.code}]: ${iss.message}`,
        });
      }
    }

    for (const s of c.slots ?? []) {
      if (s.defaultNodes && s.defaultNodes.length > 0) {
        const slotNode = {
          component: c.identity.id,
          tagName,
          package: c.identity.package,
          slots: { [s.name]: s.defaultNodes },
        };
        const res = validateDeclarativeNode(slotNode, registry, { requireAuthorized: true });
        for (const iss of res.issues) {
          issues.push({
            source: `slot.defaultNodes (${tagName}#${s.name || 'default'})`,
            message: `${iss.path || '/'} [${iss.code}]: ${iss.message}`,
          });
        }
      }
    }
  }

  // Inventory checks against real repository component folders
  if (!synthetic) {
    const expected = options.expectedComponents ?? discoverComponentFolders(root);
    for (const folder of expected) {
      const folderPath = resolve(root, 'src/components', folder);
      if (!existsSync(join(folderPath, 'index.ts'))) {
        issues.push({
          source: `src/components/${folder}`,
          message: `Component folder "${folder}" is missing index.ts.`,
        });
      }
      if (!seenFolders.has(folder)) {
        issues.push({
          source: `src/components/${folder}`,
          message: `Component folder "${folder}" is not represented in custom-elements.json.`,
        });
      }
      if (rootIndex && !rootIndex.includes(`./components/${folder}/index.js`)) {
        issues.push({
          source: `src/index.ts`,
          message: `Component "${folder}" is not re-exported from src/index.ts. Run \`npm run generate\`.`,
        });
      }
      // Check for orphan contract files
      const contractFiles = readdirSync(folderPath).filter((f) => f.endsWith('.contract.ts'));
      if (contractFiles.length === 0) {
        issues.push({
          source: `src/components/${folder}`,
          message: `Component folder "${folder}" has no *.contract.ts file.`,
        });
      }
      for (const cf of contractFiles) {
        const expectedTag = cf.replace(/\.contract\.ts$/, '');
        if (!seenTags.has(expectedTag)) {
          issues.push({
            source: `src/components/${folder}/${cf}`,
            message: `Orphan contract file "${cf}": <${expectedTag}> was not found in custom-elements.json.`,
          });
        }
      }
    }
  }

  return issues;
}

export function validateManifest(
  manifestPath: string,
  options: ManifestValidationOptions = {},
): ValidationIssue[] {
  if (!existsSync(manifestPath)) {
    return [{ source: manifestPath, message: 'custom-elements.json not found. Run `npm run manifest` first.' }];
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as CemManifest;
  return validateManifestObject(manifest, options);
}

// CLI execution
const isMain =
  process.argv[1] &&
  (process.argv[1].endsWith('validate-contract.ts') || process.argv[1].endsWith('script.mjs'));

if (isMain) {
  const allIssues: ValidationIssue[] = [];

  const validDir = resolve(defaultRoot, 'contract/examples/valid');
  if (existsSync(validDir)) {
    for (const file of readdirSync(validDir).filter((f) => f.endsWith('.json'))) {
      const data = JSON.parse(readFileSync(join(validDir, file), 'utf8'));
      allIssues.push(...validateContractObject(data, `examples/valid/${file}`));
    }
  }

  const invalidDir = resolve(defaultRoot, 'contract/examples/invalid');
  if (existsSync(invalidDir)) {
    for (const file of readdirSync(invalidDir).filter((f) => f.endsWith('.json'))) {
      const data = JSON.parse(readFileSync(join(invalidDir, file), 'utf8'));
      const errs = validateContractObject(data, `examples/invalid/${file}`);
      if (errs.length === 0) {
        allIssues.push({
          source: `examples/invalid/${file}`,
          message: 'Expected invalid contract example to fail schema validation, but it passed.',
        });
      }
    }
  }

  const cemPath = resolve(defaultRoot, 'custom-elements.json');
  allIssues.push(...validateManifest(cemPath));

  if (allIssues.length > 0) {
    console.error(`Contract validation failed with ${allIssues.length} issue(s):`);
    for (const issue of allIssues) {
      console.error(`  - [${issue.source}] ${issue.message}`);
    }
    process.exit(1);
  }

  const manifest = JSON.parse(readFileSync(cemPath, 'utf8')) as CemManifest;
  const count = (manifest.modules ?? [])
    .flatMap((m) => m.declarations ?? [])
    .filter((d) => d.tagName && d['x-lui']).length;
  console.log(`Contract validation passed (${count} custom element(s) verified).`);
}
