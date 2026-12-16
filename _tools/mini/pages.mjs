// Refresh game pages and small poster illustrations after changing the catalog or cover art.
// No build runs on the site. Run locally with Node 22+ and @napi-rs/canvas.
import {createRequire} from 'node:module';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {games} from '../../game/mini/catalog.js';
const {createCanvas,Path2D} = createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.Path2D = Path2D;
const cards = [];
for (const {id,name,en,description,genre,accent,tone} of games) {
  const dir = 'game/' + id;
  mkdirSync(dir,{recursive:true});
  writeFileSync(dir + '/index.html', `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="${tone}">
  <meta name="google-adsense-account" content="ca-pub-7909903739221727">
  <meta name="description" content="${name} · ${description}。六关${genre}挑战，支持键盘与触屏，本机记录通关进度。">
  <title>${name} · 轻挑战 · MAI ARCADE</title>
  <link rel="icon" href="../mini/pad.svg">
  <link rel="stylesheet" href="../mini/stage.css">
  <script defer src="/services.js"></script>
</head>
<body>
  <main><h1>${name}</h1><p>${description}</p><a href="../#mini">返回游戏大厅</a></main>
  <script type="module">
    import {mount} from '../mini/stage.js';
    import create from './play.js';
    mount('${id}', create);
  </script>
</body>
</html>
`);
  if (!process.argv.includes('--pages') && (process.argv.length === 2 || process.argv.includes(id))) {
    const {cover} = await import('../../' + dir + '/play.js');
    const surface = createCanvas(960,540), c = surface.getContext('2d');
    c.scale(1.5,1.5); c.lineJoin = c.lineCap = 'round';
    cover(c);
    writeFileSync(dir + '/cover.webp',surface.toBuffer('image/webp',88));
  }
  const eager = cards.length < 3;
  cards.push(`<a class="mini" data-id="${id}" style="--accent:${accent};--tone:${tone}" href="./${id}/">
  <div class="pic"><img src="./${id}/cover.webp" width="960" height="540" loading="${eager?'eager':'lazy'}" decoding="async" alt=""><span class="genre">${genre}</span><span class="cleared" hidden></span></div>
  <div class="entry"><div><b>${en}</b><h2>${name}</h2><p>${description}</p></div><span class="play">开始游戏</span></div>
</a>`);
}
const lobby = 'game/index.html';
const html = readFileSync(lobby,'utf8');
const rendered = html
  .replace(/<!-- picks:start -->[\s\S]*?<!-- picks:end -->/, '<!-- picks:start -->\n' + cards.slice(0,6).join('\n') + '\n<!-- picks:end -->')
  .replace(/<!-- mini:start -->[\s\S]*?<!-- mini:end -->/, '<!-- mini:start -->\n' + cards.slice(6).join('\n') + '\n<!-- mini:end -->');
if (html !== rendered) writeFileSync(lobby,rendered);
