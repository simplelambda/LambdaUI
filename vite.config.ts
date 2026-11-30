import { defineConfig, type Plugin } from 'vite';

const PREPAINT_BOOT_SCRIPT = `<script>(function(){try{var p=new URLSearchParams(location.search),s=function(k,d){try{return p.get(k)||sessionStorage.getItem('lui-gallery:'+k)||d}catch(e){return p.get(k)||d}},h=document.documentElement;h.setAttribute('data-lui-theme',s('theme','light'));h.setAttribute('data-lui-density',s('density','comfortable'));h.dir=s('dir','ltr');var m=s('motion','');if(m)h.setAttribute('data-lui-motion',m);var a=s('accent','');if(a)h.style.setProperty('--lui-accent',a);}catch(e){}})();</script>`;

function lambdauiPrepaintPlugin(): Plugin {
  return {
    name: 'lambdaui-prepaint-boot',
    transformIndexHtml(html, ctx) {
      const url = (ctx.originalUrl ?? ctx.path ?? '').replace(/\\/g, '/');
      const isExample = url.includes('/examples/');
      const isTemplate = url.includes('/templates/');
      if (!isExample && !isTemplate) return html;

      let out = html;
      // Inject synchronous pre-paint theme/density/dir/motion boot right after <head>
      if (!out.includes('lui-gallery:')) {
        out = out.replace(/<head([^>]*)>/i, `<head$1>\n    ${PREPAINT_BOOT_SCRIPT}`);
      }
      // For gallery pages, link lambdaui.css and fonts.css in <head> before gallery.css
      // so tokens and fonts are render-blocking and ready before first paint (zero FOUC).
      if (isExample && !out.includes('lambdaui.css')) {
        out = out.replace(
          /<link\s+rel="stylesheet"\s+href="[^"]*gallery\.css"\s*\/?>/i,
          (match) =>
            `<link rel="stylesheet" href="/src/styles/lambdaui.css" />\n    <link rel="stylesheet" href="/src/styles/fonts.css" />\n    ${match}`,
        );
      }
      return out;
    },
  };
}

export default defineConfig({
  plugins: [lambdauiPrepaintPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    target: 'es2022',
  },
});
