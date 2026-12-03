import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { buildSync } from 'esbuild';

/**
 * Generates two ready-to-use distributions of the HTML gallery from the single
 * `examples/` source tree (without duplicating example content):
 *
 * 1. `dist-examples/static/`     — Static HTTP gallery (any static server, no Vite/Node).
 * 2. `dist-examples/standalone/` — Autonomous `file://`-openable HTML gallery using
 *    classic IIFE scripts, local CSS/fonts, and relative links (zero CORS/module errors).
 */

const root = process.cwd();
const outRoot = resolve(root, 'dist-examples');
const staticDir = join(outRoot, 'static');
const standaloneDir = join(outRoot, 'standalone');

rmSync(outRoot, { recursive: true, force: true });
mkdirSync(join(staticDir, 'assets'), { recursive: true });
mkdirSync(join(standaloneDir, 'assets'), { recursive: true });

// 1. Bundle LambdaUI (ESM for static HTTP, classic IIFE for standalone file://)
buildSync({
  entryPoints: [resolve(root, 'src/index.ts')],
  outfile: join(staticDir, 'assets/lambdaui.esm.js'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
});

buildSync({
  entryPoints: [resolve(root, 'src/index.ts')],
  outfile: join(standaloneDir, 'assets/lambdaui.iife.js'),
  bundle: true,
  format: 'iife',
  globalName: 'LambdaUI',
  target: 'es2022',
  minify: true,
});

const PREPAINT_BOOT_SCRIPT = `<script>(function(){try{var p=new URLSearchParams(location.search),s=function(k,d){try{return p.get(k)||sessionStorage.getItem('lui-gallery:'+k)||d}catch(e){return p.get(k)||d}},h=document.documentElement;h.setAttribute('data-lui-theme',s('theme','light'));h.setAttribute('data-lui-density',s('density','comfortable'));h.dir=s('dir','ltr');var m=s('motion','');if(m)h.setAttribute('data-lui-motion',m);var a=s('accent','');if(a)h.style.setProperty('--lui-accent',a);}catch(e){}})();</script>`;

// 2. Bundle gallery helper (classic IIFE exposing window.LuiGallery for standalone,
//    and ESM for static HTTP) — stripping CSS side-effect imports since CSS is linked directly.
const gallerySource = readFileSync(resolve(root, 'examples/shared/gallery.js'), 'utf8')
  .replace(/import\s+['"][^'"]+\.css['"];?\n?/g, '');

const tmpGalleryPath = resolve(root, 'node_modules/.cache/lui-gallery-entry.js');
mkdirSync(dirname(tmpGalleryPath), { recursive: true });
writeFileSync(
  tmpGalleryPath,
  gallerySource
    .replace(
      /from\s+['"]\.\.\/\.\.\/package\.json['"](?:\s+with\s+\{[^}]*\})?/g,
      `from '${resolve(root, 'package.json').replace(/\\/g, '/')}'`,
    )
    .replace(
      "from '../../src/foundations/tokens/theme-utils.ts'",
      `from '${resolve(root, 'src/foundations/tokens/theme-utils.ts').replace(/\\/g, '/')}'`,
    ),
  'utf8',
);

buildSync({
  entryPoints: [tmpGalleryPath],
  outfile: join(staticDir, 'assets/gallery.esm.js'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
});

buildSync({
  entryPoints: [tmpGalleryPath],
  outfile: join(standaloneDir, 'assets/gallery.iife.js'),
  bundle: true,
  format: 'iife',
  globalName: 'LuiGallery',
  target: 'es2022',
  minify: true,
});

// Include the full icon catalog and previews only on the icon picker gallery page.
for (const [dir, format] of [[staticDir, 'esm'], [standaloneDir, 'iife']] as const) {
  buildSync({
    entryPoints: [resolve(root, 'examples/shared/icon-picker-demo.js')],
    outfile: join(dir, `assets/icon-picker-demo.${format}.js`),
    bundle: true,
    format,
    globalName: format === 'iife' ? 'LuiIconPickerDemo' : undefined,
    target: 'es2022',
    minify: true,
  });
  cpSync(resolve(root, 'src/foundations/icons/LUCIDE-LICENSE.txt'), join(dir, 'assets/LUCIDE-LICENSE.txt'));
}

// 3. Copy local CSS, template-boot, and self-hosted fonts into both distributions
buildSync({
  entryPoints: [resolve(root, 'templates/shared/template-boot.js')],
  outfile: join(staticDir, 'assets/template-boot.esm.js'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
});

buildSync({
  entryPoints: [resolve(root, 'templates/shared/template-boot.js')],
  outfile: join(standaloneDir, 'assets/template-boot.iife.js'),
  bundle: true,
  format: 'iife',
  globalName: 'LuiTemplateBoot',
  target: 'es2022',
  minify: true,
});

for (const target of [staticDir, standaloneDir]) {
  const assets = join(target, 'assets');
  cpSync(resolve(root, 'src/styles/lambdaui.css'), join(assets, 'lambdaui.css'));
  cpSync(resolve(root, 'src/styles/fonts.css'), join(assets, 'fonts.css'));
  cpSync(resolve(root, 'examples/shared/gallery.css'), join(assets, 'gallery.css'));
  if (existsSync(resolve(root, 'templates/shared/template-base.css'))) {
    cpSync(resolve(root, 'templates/shared/template-base.css'), join(assets, 'template-base.css'));
  }
  const fontsSrc = resolve(root, 'src/styles/fonts');
  if (existsSync(fontsSrc)) {
    cpSync(fontsSrc, join(assets, 'fonts'), { recursive: true });
  }
}

// 4. Collect all HTML pages under examples/ (excluding React/Vue framework apps)
function collectHtmlFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === 'integrations' || entry === 'external-component' || entry === 'inspector' || entry === 'shared') {
        continue;
      }
      collectHtmlFiles(full, acc);
    } else if (entry.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const examplesRoot = resolve(root, 'examples');
const htmlFiles = collectHtmlFiles(examplesRoot);

function toPosix(p: string): string {
  return p.split('\\').join('/');
}

function transformHtml(htmlContent: string, relPath: string, mode: 'static' | 'standalone'): string {
  const depth = relPath.split('/').length - 1;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);

  // Inject pre-paint boot script & replace gallery.css link with local lambdaui.css + fonts.css + gallery.css
  let out = htmlContent
    .replace(/<head([^>]*)>/i, `<head$1>\n    ${PREPAINT_BOOT_SCRIPT}`)
    .replace(
      /<link\s+rel="stylesheet"\s+href="[^"]*gallery\.css"\s*\/?>/i,
      `<link rel="stylesheet" href="${prefix}assets/lambdaui.css" />\n    <link rel="stylesheet" href="${prefix}assets/fonts.css" />\n    <link rel="stylesheet" href="${prefix}assets/gallery.css" />`,
    );

  // Transform inline <script type="module"> blocks
  out = out.replace(/<script\s+type="module">([\s\S]*?)<\/script>/gi, (_, rawBody: string) => {
    const usesAppendLog = rawBody.includes('appendEventLog');
    const usesListIcons = rawBody.includes('listIcons');
    const usesIconPickerDemo = rawBody.includes('configureIconPicker');

    // Strip all static ES import lines
    const cleanedBody = rawBody
      .replace(/^\s*import\s+[\s\S]*?;\s*$/gm, '')
      .trim();

    if (mode === 'static') {
      const imports = [
        `import '${prefix}assets/lambdaui.esm.js';`,
        usesAppendLog
          ? `import { appendEventLog } from '${prefix}assets/gallery.esm.js';`
          : `import '${prefix}assets/gallery.esm.js';`,
      ];
      if (usesListIcons) {
        imports.push(`import { listIcons } from '${prefix}assets/lambdaui.esm.js';`);
      }
      if (usesIconPickerDemo) {
        imports.push(`import { registerLucideIcon } from '${prefix}assets/lambdaui.esm.js';`);
        imports.push(`import { configureIconPicker } from '${prefix}assets/icon-picker-demo.esm.js';`);
      }
      return `<script type="module">\n${imports.join('\n')}\n${cleanedBody}\n    </script>`;
    }

    // Standalone file:// mode: classic scripts only, no ES modules!
    const helpers: string[] = [];
    if (usesAppendLog) helpers.push('const { appendEventLog } = window.LuiGallery;');
    if (usesListIcons) helpers.push('const { listIcons } = window.LambdaUI;');
    if (usesIconPickerDemo) {
      helpers.push('const { registerLucideIcon } = window.LambdaUI;', 'const { configureIconPicker } = window.LuiIconPickerDemo;');
    }
    const demoScript = usesIconPickerDemo
      ? `\n    <script src="${prefix}assets/icon-picker-demo.iife.js"></script>`
      : '';

    const inlineBlock =
      cleanedBody.length > 0
        ? `\n    <script>\n      window.addEventListener('DOMContentLoaded', () => {\n        ${helpers.join('\n        ')}\n        ${cleanedBody}\n      });\n    </script>`
        : '';

    return `<script src="${prefix}assets/lambdaui.iife.js"></script>\n    <script src="${prefix}assets/gallery.iife.js"></script>${demoScript}${inlineBlock}`;
  });

  return out;
}

for (const file of htmlFiles) {
  const rel = toPosix(relative(examplesRoot, file));
  const raw = readFileSync(file, 'utf8');

  const staticOut = join(staticDir, rel);
  mkdirSync(dirname(staticOut), { recursive: true });
  writeFileSync(staticOut, transformHtml(raw, rel, 'static'), 'utf8');

  const standaloneOut = join(standaloneDir, rel);
  mkdirSync(dirname(standaloneOut), { recursive: true });
  writeFileSync(standaloneOut, transformHtml(raw, rel, 'standalone'), 'utf8');
}

// 5. Also build all reusable templates under templates/ into static & standalone distributions
const templatesRoot = resolve(root, 'templates');
let templateCount = 0;

function transformTemplateHtml(
  htmlContent: string,
  relPathFromRoot: string,
  mode: 'static' | 'standalone',
): string {
  const depth = relPathFromRoot.split('/').length - 1;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);

  let out = htmlContent
    .replace(/<head([^>]*)>/i, `<head$1>\n    ${PREPAINT_BOOT_SCRIPT}`)
    .replace(/href="[^"]*src\/styles\/lambdaui\.css"/gi, `href="${prefix}assets/lambdaui.css"`)
    .replace(/href="[^"]*src\/styles\/fonts\.css"/gi, `href="${prefix}assets/fonts.css"`)
    .replace(/href="[^"]*template-base\.css"/gi, `href="${prefix}assets/template-base.css"`);

  out = out.replace(/<script\s+type="module">([\s\S]*?)<\/script>/gi, (_, rawBody: string) => {
    const cleanedBody = rawBody
      .replace(/^\s*import\s+[\s\S]*?;\s*$/gm, '')
      .trim();

    if (mode === 'static') {
      return `<script type="module">\nimport '${prefix}assets/template-boot.esm.js';\nimport '${prefix}assets/lambdaui.esm.js';\n${cleanedBody}\n    </script>`;
    }

    const inlineBlock =
      cleanedBody.length > 0
        ? `\n    <script>\n      window.addEventListener('DOMContentLoaded', () => {\n        ${cleanedBody}\n      });\n    </script>`
        : '';

    return `<script src="${prefix}assets/lambdaui.iife.js"></script>\n    <script src="${prefix}assets/template-boot.iife.js"></script>${inlineBlock}`;
  });

  return out;
}

if (existsSync(templatesRoot)) {
  const templateHtmlFiles = collectHtmlFiles(templatesRoot);
  templateCount = templateHtmlFiles.length;
  for (const file of templateHtmlFiles) {
    const rel = `templates/${toPosix(relative(templatesRoot, file))}`;
    const raw = readFileSync(file, 'utf8');

    const staticOut = join(staticDir, rel);
    mkdirSync(dirname(staticOut), { recursive: true });
    writeFileSync(staticOut, transformTemplateHtml(raw, rel, 'static'), 'utf8');

    const standaloneOut = join(standaloneDir, rel);
    mkdirSync(dirname(standaloneOut), { recursive: true });
    writeFileSync(standaloneOut, transformTemplateHtml(raw, rel, 'standalone'), 'utf8');
  }

  const manifestSrc = join(templatesRoot, 'templates.json');
  if (existsSync(manifestSrc)) {
    cpSync(manifestSrc, join(staticDir, 'templates/templates.json'));
    cpSync(manifestSrc, join(standaloneDir, 'templates/templates.json'));
  }
}

console.log(
  `Built ${htmlFiles.length} example page(s) and ${templateCount} template(s) to dist-examples/static/ and dist-examples/standalone/ (file:// compatible).`,
);
