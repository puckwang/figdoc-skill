#!/usr/bin/env node
// 把圖文頁裡 <img src="screens/a.png"> 的圖片內嵌成 data URI，讓頁面成為單一檔案，用 Artifact 或傳檔案交付時圖片不會遺失。
//
//   node embed-images.mjs <頁面.html> [輸出.html]   沒有寫輸出時直接改原檔
//
// 只讀頁面所在資料夾（含子資料夾）的 png、jpg、webp，不連外。有任何一張找不到或不能用就不寫檔，結束碼 1。
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';

const [page, out = page] = process.argv.slice(2);
if (!page) { console.error('用法：node embed-images.mjs <頁面.html> [輸出.html]'); process.exit(1); }
const LIMIT = 5 * 1024 * 1024;
const root = realpathSync(dirname(resolve(page)));
// 以檔案開頭的 bytes 判斷格式，不看副檔名。
const type = (b) => (b.subarray(0, 8).toString('latin1') === '\x89PNG\r\n\x1a\n' ? 'png'
  : b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpeg'
    : b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' ? 'webp' : null);
const errors = [];
let count = 0;
const html = readFileSync(page, 'utf8');
// 只處理 <main> 的內容，不碰樣板的程式：改動程式會讓 CSP hash 不符。
// 檔頭的說明註解也寫到 <main>，所以取最後一個。
const to = html.lastIndexOf('</main>');
const from = html.lastIndexOf('<main>', to);
if (from < 0 || to < from) { console.error('不是圖文頁：找不到 <main>'); process.exit(1); }
const main = html.slice(from, to).replace(/(<img\b[^>]*?\ssrc=)(["'])(?!data:)([^"']*)\2/gi, (all, head, q, src) => {
  try {
    const file = realpathSync(resolve(root, src));
    if (!file.startsWith(root + sep)) throw new Error('不在頁面的資料夾內');
    const data = readFileSync(file);
    const t = type(data);
    if (!t) throw new Error('不是 PNG、JPEG 或 WebP');
    count++;
    return `${head}${q}data:image/${t};base64,${data.toString('base64')}${q}`;
  } catch (e) {
    errors.push(`${src}：${e.code === 'ENOENT' ? '找不到檔案' : e.message}`);
    return all;
  }
});
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const result = html.slice(0, from) + main + html.slice(to);
writeFileSync(out, result);
const size = Buffer.byteLength(result);
console.log(`已內嵌 ${count} 張圖，${(size / 1024 / 1024).toFixed(1)} MB：${out}`);
if (size > LIMIT) console.warn('超過 5 MB，手機開啟會慢，有些工具也不收。裁切圖片，或改用 JPEG、WebP。');
