import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const mime = {webp: 'image/webp', mp3: 'audio/mpeg', svg: 'image/svg+xml'};
function inline(path) {
  const bytes = readFileSync(new URL(path, root));
  return 'data:' + mime[path.split('.').pop()] + ';base64,' + bytes.toString('base64');
}
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace('<script src="arcade.js"></script>', () => '<script>' + read('arcade.js') + '</script>')
  .replace(/(?:classic|hug|logo|felt|sky)\.webp|icon\.svg|theme\.mp3/g, inline);
if (/(?:src|href)="(?!data:|#)|url\((?!data:)/.test(html)) {
  throw new Error('检测到未内嵌的资源，请检查文件名。');
}
const out = new URL('offline/抓只小龙娘-绒绒乐园.html', root);
mkdirSync(new URL('offline/', root), {recursive: true});
writeFileSync(out, html);
console.log(fileURLToPath(out));
