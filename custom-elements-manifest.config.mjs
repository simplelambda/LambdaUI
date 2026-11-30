import { existsSync, mkdirSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { buildSync } from 'esbuild';

const require = createRequire(import.meta.url);

/**
 * Custom Elements Manifest plugin for LambdaUI:
 * 1. Recognises `registerElement('lui-foo', LuiFoo)` in the AST and attaches
 *    `tagName`, `customElement: true`, and the `custom-element-definition` export.
 * 2. Synchronously loads each component's co-located `*.contract.ts` (single
 *    source of truth) during `packageLinkPhase` and merges it into
 *    `declaration['x-lui']`, synchronising `slots`, `events`, `cssParts`, and
 *    `cssProperties`.
 */
function lambdaUiContractPlugin() {
  const definitionsByModule = new Map();

  return {
    name: 'lambdaui-contract-plugin',

    analyzePhase({ ts, node, moduleDoc }) {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'registerElement' &&
        node.arguments.length >= 2
      ) {
        const [tagArg, classArg] = node.arguments;
        if (ts.isStringLiteral(tagArg) && ts.isIdentifier(classArg)) {
          const list = definitionsByModule.get(moduleDoc.path) ?? [];
          list.push({ tagName: tagArg.text, className: classArg.text });
          definitionsByModule.set(moduleDoc.path, list);
        }
      }
    },

    moduleLinkPhase({ moduleDoc }) {
      const defs = definitionsByModule.get(moduleDoc.path);
      if (!defs) return;

      for (const { tagName, className } of defs) {
        const decl = (moduleDoc.declarations ?? []).find(
          (d) => d.kind === 'class' && d.name === className,
        );
        if (decl) {
          decl.tagName = tagName;
          decl.customElement = true;
        }
        moduleDoc.exports = moduleDoc.exports ?? [];
        const hasExport = moduleDoc.exports.some(
          (e) => e.kind === 'custom-element-definition' && e.name === tagName,
        );
        if (!hasExport) {
          moduleDoc.exports.push({
            kind: 'custom-element-definition',
            name: tagName,
            declaration: {
              name: className,
              module: moduleDoc.path,
            },
          });
        }
      }
    },

    packageLinkPhase({ customElementsManifest }) {
      const root = process.cwd();
      const componentsRoot = resolve(root, 'src/components');
      if (!existsSync(componentsRoot)) return;

      const contractsByTag = new Map();
      const dirs = readdirSync(componentsRoot, { withFileTypes: true }).filter((d) =>
        d.isDirectory(),
      );

      const cacheRoot = resolve(root, 'node_modules/.cache/lui-cem');
      mkdirSync(cacheRoot, { recursive: true });
      const tmp = mkdtempSync(join(cacheRoot, 'cem-'));

      try {
        // Load contract normalizer once so every emitted x-lui entry has explicit, unambiguous metadata
        const normOut = join(tmp, 'normalize.cjs');
        buildSync({
          entryPoints: [resolve(root, 'src/contract/normalize.ts')],
          outfile: normOut,
          bundle: true,
          platform: 'node',
          format: 'cjs',
          target: 'node20',
          packages: 'external',
        });
        const { normalizeContract } = require(normOut);

        for (const dir of dirs) {
          const folder = join(componentsRoot, dir.name);
          const files = readdirSync(folder).filter((f) => f.endsWith('.contract.ts'));
          for (const file of files) {
            const entry = join(folder, file);
            const outfile = join(tmp, `${dir.name}-${file}.cjs`);
            buildSync({
              entryPoints: [entry],
              outfile,
              bundle: true,
              platform: 'node',
              format: 'cjs',
              target: 'node20',
              packages: 'external',
            });
            const mod = require(outfile);
            const rawContract = mod.contract ?? mod.default;
            if (rawContract?.identity?.tagName) {
              contractsByTag.set(rawContract.identity.tagName, normalizeContract(rawContract));
            }
          }
        }
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }

      for (const mod of customElementsManifest.modules ?? []) {
        for (const decl of mod.declarations ?? []) {
          if (!decl.tagName) continue;
          const contract = contractsByTag.get(decl.tagName);
          if (!contract) continue;

          decl['x-lui'] = contract;

          if (contract.identity?.description && !decl.description) {
            decl.description = contract.identity.description;
          }

          if (Array.isArray(contract.slots)) {
            decl.slots = contract.slots.map((s) => ({
              name: s.name,
              description: s.description,
            }));
          }

          if (Array.isArray(contract.events)) {
            decl.events = contract.events.map((e) => ({
              name: e.name,
              type: { text: e.type ?? 'CustomEvent' },
              description: e.description,
            }));
          }

          if (Array.isArray(contract.styles?.parts)) {
            decl.cssParts = contract.styles.parts.map((p) => ({
              name: p.name,
              description: p.description,
            }));
          }

          if (Array.isArray(contract.styles?.tokens)) {
            decl.cssProperties = contract.styles.tokens.map((t) => ({
              name: t.name,
              description: t.description,
              default: t.default,
            }));
          }
        }
      }
    },
  };
}

export default {
  globs: ['src/components/**/lui-*.ts'],
  exclude: [
    'src/**/*.test.ts',
    'src/**/*.browser.test.ts',
    'src/**/*.stories.ts',
    'src/**/*.contract.ts',
    'src/**/*.styles.ts',
  ],
  outdir: '.',
  packagejson: false,
  litelement: true,
  dev: false,
  plugins: [lambdaUiContractPlugin()],
};
