import fs from 'node:fs';
import path from 'node:path';

// Safely converts Vite's inline <script type="module" crossorigin> into a classic IIFE <script>
// at the end of <body> using slice() so `$&` / `$'` in minified bundles are never expanded.
const srcPath = path.resolve('dist-offline/index.html');
const destPath = path.resolve('5_6_8.html');

const raw = fs.readFileSync(srcPath, 'utf8');
const startMatch = raw.match(/<script\s+type="module"[^>]*>/);
if (!startMatch || startMatch.index === undefined) {
  throw new Error('Could not locate inline <script type="module"> tag in dist-offline/index.html');
}
const startTag = startMatch[0];
const startIdx = startMatch.index;
const endIdx = raw.indexOf('</script>', startIdx);
if (endIdx === -1) {
  throw new Error('Could not locate closing </script> tag');
}

const jsCode = raw.slice(startIdx + startTag.length, endIdx);
const withoutModule = raw.slice(0, startIdx) + raw.slice(endIdx + '</script>'.length);
const bodyCloseIdx = withoutModule.lastIndexOf('</body>');
if (bodyCloseIdx === -1) {
  throw new Error('Could not locate </body>');
}

const classicScript = `<script>(function(){\n${jsCode}\n})();</script>\n`;
const finalHtml =
  withoutModule.slice(0, bodyCloseIdx) + classicScript + withoutModule.slice(bodyCloseIdx);

fs.writeFileSync(srcPath, finalHtml, 'utf8');
fs.writeFileSync(destPath, finalHtml, 'utf8');
console.log(`Offline singlefile HTML generated: ${destPath} (${(finalHtml.length / 1024).toFixed(1)} KB)`);
