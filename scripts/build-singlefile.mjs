import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

const ASSET_MAPPINGS = [
  {
    urlPath: '/src/assets/images/hoodie_nonzipper_front_1796455585971.jpg',
    filePath: 'src/assets/images/hoodie_nonzipper_front_1796455585971.jpg',
  },
  {
    urlPath: '/src/assets/images/hoodie_nonzipper_back_1796455586165.jpg',
    filePath: 'src/assets/images/hoodie_nonzipper_back_1796455586165.jpg',
  },
  {
    urlPath: '/src/assets/images/hoodie_zipper_front_1796455586635.jpg',
    filePath: 'src/assets/images/hoodie_zipper_front_1796455586635.jpg',
  },
  {
    urlPath: '/src/assets/images/hoodie_zipper_back_1796455586332.jpg',
    filePath: 'src/assets/images/hoodie_zipper_back_1796455586332.jpg',
  },
  {
    urlPath: '/assets/aistudio/Picsart_26-11-13_15-44-35-411_b16e800d.jpg',
    filePath: 'public/assets/aistudio/Picsart_26-11-13_15-44-35-411_b16e800d.jpg',
  },
];

if (!fs.existsSync(INDEX_HTML_PATH)) {
  throw new Error('dist/index.html not found. Run `npm run build` first.');
}

let html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

const cssMatch = html.match(/<link\s+rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/i);
if (!cssMatch) {
  throw new Error('Could not find compiled CSS link tag in dist/index.html.');
}
const cssRelPath = cssMatch[1].replace(/^\//, '');
const cssContent = fs
  .readFileSync(path.join(DIST_DIR, cssRelPath), 'utf8')
  .replace(/<\/style>/gi, '<\\/style>');

const jsMatch = html.match(/<script\s+type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/i);
if (!jsMatch) {
  throw new Error('Could not find compiled JS module script tag in dist/index.html.');
}
const jsRelPath = jsMatch[1].replace(/^\//, '');
let jsContent = fs.readFileSync(path.join(DIST_DIR, jsRelPath), 'utf8');

for (const asset of ASSET_MAPPINGS) {
  const absImg = path.join(ROOT, asset.filePath);
  if (!fs.existsSync(absImg)) {
    throw new Error(`Missing product image: ${absImg}`);
  }
  const base64 = fs.readFileSync(absImg).toString('base64');
  const dataUri = `data:image/jpeg;base64,${base64}`;
  jsContent = jsContent.split(asset.urlPath).join(dataUri);
}

jsContent = jsContent.replace(/<\/script>/gi, '<\\/script>');

html = html.replace(cssMatch[0], () => `<style>\n${cssContent}\n</style>`);
html = html.replace(jsMatch[0], '');
html = html.replace(
  /<\/body>/i,
  () => `  <script type="module">\n${jsContent}\n    </script>\n  </body>`
);

const rootOutput = path.join(ROOT, 'uddipto27-singlefile.html');
const publicDir = path.join(ROOT, 'public');
fs.mkdirSync(publicDir, { recursive: true });
const publicOutput = path.join(publicDir, 'uddipto27-singlefile.html');

fs.writeFileSync(rootOutput, html, 'utf8');
fs.writeFileSync(publicOutput, html, 'utf8');

const sizeMb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`Generated single-file HTML (${sizeMb} MB):`);
console.log(` - ${rootOutput}`);
console.log(` - ${publicOutput}`);
