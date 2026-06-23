const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const assetsRoot = path.join(root, 'assets');

function listTsFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...listTsFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      result.push(full);
    }
  }
  return result;
}

function resolveRelativeImport(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [
    `${base}.ts`,
    path.join(base, 'index.ts'),
  ];
  return candidates.find(candidate => fs.existsSync(candidate)) || null;
}

const importPattern = /from\s+['"]([^'"]+)['"]/g;
const missing = [];
let checked = 0;

for (const file of listTsFiles(assetsRoot)) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(importPattern)) {
    const specifier = match[1];
    if (!specifier.startsWith('.')) continue;
    checked += 1;
    if (!resolveRelativeImport(file, specifier)) {
      missing.push({
        file: path.relative(root, file).replace(/\\/g, '/'),
        specifier,
      });
    }
  }
}

if (missing.length > 0) {
  for (const item of missing) {
    console.error(`${item.file}: missing ${item.specifier}`);
  }
  throw new Error(`Missing relative imports: ${missing.length}`);
}

console.log(`relative imports ok: ${checked}`);
