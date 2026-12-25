import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const katex = require('katex');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(label, cmd) {
  console.log(`\n[GATE] ${label} ...`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
  console.log(`[PASS] ${label}`);
}

function walkSourceFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkSourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

// 1. TypeScript strict type-check
run('TypeScript strict check (tsc --noEmit)', 'npx tsc --noEmit');

// 2. Unit & invariant test suite
run('Vitest unit & syllabus/DAG invariant suite', 'npx vitest run');

// 3. Static KaTeX formula compile check & raw LaTeX leak scan
console.log('\n[GATE] KaTeX formula compile & LaTeX leak audit ...');
const srcFiles = walkSourceFiles(path.join(ROOT, 'src'));
let formulaCount = 0;
const katexErrors = [];
const katexWarnings = [];
const latexLeaks = [];

for (const f of srcFiles) {
  const content = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);

  const reRaw = /String\.raw`([^`]+)`/g;
  let m;
  while ((m = reRaw.exec(content))) {
    formulaCount++;
    const tex = m[1];
    try {
      katex.renderToString(tex, {
        displayMode: true,
        throwOnError: true,
        strict: (code, msg) => {
          if (code !== 'unicodeTextInMathMode') {
            katexWarnings.push(`${rel}: [${code}] ${msg} => ${tex}`);
          }
          return 'ignore';
        },
      });
    } catch (err) {
      katexErrors.push(`${rel}: ${err.message} => ${tex}`);
    }
  }

  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const t = line.trim();
    if (t.startsWith('//') || t.startsWith('*') || line.includes('String.raw') || line.includes('tex:')) {
      return;
    }
    if (/\\(frac|sqrt|alpha|beta|chi|mu|sigma|bar|pm|le|ge|ne|sum|cdot|times)\b/.test(line)) {
      latexLeaks.push(`${rel}:${idx + 1}: ${t}`);
    }
  });
}

if (katexErrors.length > 0 || katexWarnings.length > 0 || latexLeaks.length > 0) {
  console.error('KaTeX errors:', katexErrors);
  console.error('KaTeX warnings:', katexWarnings);
  console.error('Raw LaTeX leaks:', latexLeaks);
  process.exit(1);
}
console.log(`[PASS] KaTeX audit (${formulaCount} formulas, 0 errors, 0 warnings, 0 leaks)`);

// 4. Production build & Offline singlefile build
run('Vite production build', 'npm run build');
run('Offline singlefile HTML build', 'npm run build:offline');

// 5. Offline bundle integrity & leak scan
console.log('\n[GATE] Offline singlefile bundle integrity & leak scan ...');
const offlinePath = path.join(ROOT, '5_6_8.html');
if (!fs.existsSync(offlinePath)) {
  throw new Error(`Missing offline output: ${offlinePath}`);
}
const html = fs.readFileSync(offlinePath, 'utf8');
const issues = [];

if (!/^<!doctype html>/i.test(html.trimStart())) {
  issues.push('Missing <!DOCTYPE html> header');
}
if (/<script\s+type="module"/i.test(html)) {
  issues.push('Contains <script type="module"> which fails when opened via file://');
}
if (!html.includes('<script>(function(){')) {
  issues.push('Missing classic IIFE <script>(function(){ wrapper');
}
if (/<(?:script|link)[^>]*(?:src|href)="https?:\/\//i.test(html)) {
  issues.push('Contains external HTTP/HTTPS script or stylesheet CDN dependency');
}
if (/sourceMappingURL=/i.test(html)) {
  issues.push('Contains unexpected sourceMappingURL reference');
}
if (/D:\\桌面|D:\/桌面|C:\\Users|C:\/Users/i.test(html)) {
  issues.push('Contains leaked local absolute filesystem path');
}
if (!html.includes('katex-display') || !html.includes('data:font/woff2')) {
  issues.push('KaTeX CSS or inlined WOFF2 math fonts missing from offline bundle');
}

if (issues.length > 0) {
  console.error('Offline bundle gate failures:', issues);
  process.exit(1);
}
console.log(
  `[PASS] Offline singlefile integrity (${(html.length / 1024).toFixed(1)} KB, classic IIFE, 0 external deps, 0 leaks)`
);
console.log('\n✅ ALL GATE CHECKS PASSED!');
