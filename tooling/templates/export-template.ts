import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

interface TemplateEntry {
  id: string;
  name: string;
  description: string;
  entry: string;
  assets: string[];
  dependencies: string[];
}

interface TemplateManifest {
  templates: TemplateEntry[];
}

const [, , templateId, destArg] = process.argv;
const root = process.cwd();
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { version: string };
const manifestPath = resolve(root, 'templates/templates.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as TemplateManifest;

if (!templateId || templateId === '--list') {
  console.log('Available LambdaUI templates:');
  for (const t of manifest.templates) {
    console.log(`  ${t.id.padEnd(26)} ${t.name} — ${t.entry}`);
  }
  console.log('\nUsage: npm run export-template -- <template-id> <destination-dir>');
  process.exit(0);
}

const tpl = manifest.templates.find((t) => t.id === templateId);
if (!tpl) {
  console.error(`Unknown template "${templateId}". Run \`npm run export-template -- --list\` to see available templates.`);
  process.exit(1);
}

const destDir = resolve(root, destArg || `exported-${tpl.id.replace(/\./g, '-')}`);
mkdirSync(destDir, { recursive: true });

// Rewrite local repo stylesheet links & imports into Vite-resolvable `@simplelambda/lambdaui` imports
let html = readFileSync(resolve(root, tpl.entry), 'utf8');
html = html
  .replace(/^\s*<link\s+rel="stylesheet"\s+href="\.\.\/\.\.\/src\/styles\/lambdaui\.css"\s*\/?>\r?\n?/gm, '')
  .replace(/^\s*<link\s+rel="stylesheet"\s+href="\.\.\/\.\.\/src\/styles\/fonts\.css"\s*\/?>\r?\n?/gm, '')
  .replace(/href="\.\.\/shared\/template-base\.css"/g, 'href="./template-base.css"')
  .replace(/import\s+['"]\.\.\/shared\/template-boot\.js['"];?/g, "import './template-boot.js';")
  .replace(
    /import\s+['"]\.\.\/\.\.\/src\/index\.ts['"];?/g,
    "import '@simplelambda/lambdaui/styles.css';\n      import '@simplelambda/lambdaui/fonts.css';\n      import '@simplelambda/lambdaui';",
  );

// Emit as index.html so `vite` and `vite build` work out of the box with zero extra config
writeFileSync(join(destDir, 'index.html'), html, 'utf8');

for (const asset of tpl.assets) {
  const src = resolve(root, asset);
  if (existsSync(src)) {
    cpSync(src, join(destDir, basename(asset)));
  }
}

const exportedPkg = {
  name: `lambdaui-${tpl.id.replace(/\./g, '-')}`,
  private: true,
  type: 'module',
  scripts: {
    dev: 'vite',
    build: 'vite build',
    preview: 'vite preview',
  },
  dependencies: {
    '@simplelambda/lambdaui': `^${pkg.version}`,
  },
  devDependencies: {
    vite: '^8.0.0',
  },
};
writeFileSync(join(destDir, 'package.json'), `${JSON.stringify(exportedPkg, null, 2)}\n`, 'utf8');
writeFileSync(
  join(destDir, 'README.md'),
  `# ${tpl.name}\n\n${tpl.description}\n\n## Run & build locally\n\n\`\`\`bash\nnpm install\nnpm run dev\nnpm run build\n\`\`\`\n\nComponents used: ${tpl.dependencies.join(', ')}.\n`,
  'utf8',
);

console.log(`Exported template "${tpl.id}" (${tpl.name}) to ${destDir}`);
