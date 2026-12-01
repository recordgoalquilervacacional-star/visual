// Genera dist/backoffice-microsite.html: todo el BackOffice en un único archivo HTML
// que funciona sin servidor (datos en el localStorage del navegador).
// Uso: npm run build:html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const result = await build({
  entryPoints: [path.join(ROOT, 'public/js/app.js')],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2022',
  minify: true,
  plugins: [{
    name: 'standalone',
    setup(b) {
      b.onResolve({ filter: /^\/shared\/schema\.js$/ }, () => ({ path: path.join(ROOT, 'shared/schema.js') }));
      b.onResolve({ filter: /(^|\/)api\.js$/ }, (args) =>
        (args.importer.includes(`${path.sep}public${path.sep}`) ? { path: path.join(ROOT, 'standalone/api-local.js') } : undefined));
    },
  }],
});

const dataUri = (file, type) => `data:${type};base64,${Buffer.from(read(file)).toString('base64')}`;
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = read('public/index.html')
  .replace('<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">',
    `<link rel="icon" href="${dataUri('public/img/favicon.svg', 'image/svg+xml')}" type="image/svg+xml">`)
  .replace('<link rel="stylesheet" href="/css/styles.css">', `<style>\n${read('public/css/styles.css')}\n</style>`)
  .replace('<script type="module" src="/js/app.js"></script>',
    `<script>window.BO_STANDALONE = true; window.BO_LOGIN_BG = ${JSON.stringify(dataUri('public/img/login-bg.svg', 'image/svg+xml'))};</script>\n  <script>${js}</script>`);

fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const out = path.join(ROOT, 'dist/backoffice-microsite.html');
fs.writeFileSync(out, html);
console.log(`Generado ${path.relative(ROOT, out)} (${(html.length / 1024).toFixed(0)} KB)`);
