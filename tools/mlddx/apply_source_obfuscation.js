const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const mapFile = path.join(__dirname, 'source_obfuscation_map.json');
const assetsRoot = path.join(root, 'assets');

function readMap() {
  const parsed = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
  if (!parsed || !Array.isArray(parsed.entries) || parsed.entries.length === 0) {
    throw new Error('source obfuscation map has no entries');
  }
  return parsed.entries;
}

function rel(fullPath) {
  return path.relative(root, fullPath).replace(/\\/g, '/');
}

function abs(relativePath) {
  return path.join(root, relativePath);
}

function walkTsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkTsFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      out.push(full);
    }
  }
  return out;
}

function fileBase(relativePath) {
  return path.basename(relativePath, '.ts');
}

function ensureUnique(entries) {
  const seenOld = new Set();
  const seenNew = new Set();
  for (const entry of entries) {
    if (!entry.oldFile || !entry.newFile) {
      throw new Error('map entry requires oldFile and newFile');
    }
    if (seenOld.has(entry.oldFile) || seenNew.has(entry.newFile)) {
      throw new Error(`duplicate map entry: ${JSON.stringify(entry)}`);
    }
    seenOld.add(entry.oldFile);
    seenNew.add(entry.newFile);
  }
}

function getPendingEntries(entries) {
  const pending = [];
  const errors = [];

  for (const entry of entries) {
    const oldPath = abs(entry.oldFile);
    const newPath = abs(entry.newFile);
    const oldMeta = `${oldPath}.meta`;
    const newMeta = `${newPath}.meta`;
    const hasOld = fs.existsSync(oldPath);
    const hasNew = fs.existsSync(newPath);

    if (hasOld && hasNew) {
      errors.push(`${entry.oldFile} and ${entry.newFile}`);
      continue;
    }
    if (hasOld && !fs.existsSync(oldMeta)) {
      errors.push(`missing meta for ${entry.oldFile}`);
      continue;
    }
    if (hasNew && !fs.existsSync(newMeta)) {
      errors.push(`missing meta for ${entry.newFile}`);
      continue;
    }
    if (hasOld) {
      pending.push(entry);
    } else if (!hasNew) {
      errors.push(`neither old nor new file exists: ${entry.oldFile} -> ${entry.newFile}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`mixed source obfuscation state:\n${errors.join('\n')}`);
  }

  return pending;
}

function replaceImportBasenames(entries) {
  const replacements = entries.map(entry => ({
    from: fileBase(entry.oldFile),
    to: fileBase(entry.newFile),
    tokenRename: entry.tokenRename !== false,
  }));
  let changedFiles = 0;
  let replacementsCount = 0;

  for (const file of walkTsFiles(assetsRoot)) {
    let text = fs.readFileSync(file, 'utf8');
    const original = text;
    for (const item of replacements) {
      const before = text;
      if (item.tokenRename) {
        text = text.split(item.from).join(item.to);
      } else {
        text = text.replace(/(from\s+['"])([^'"]+)(['"])/g, (match, prefix, specifier, suffix) => {
          const parts = specifier.split('/');
          const base = parts[parts.length - 1];
          if (base !== item.from) return match;
          parts[parts.length - 1] = item.to;
          return `${prefix}${parts.join('/')}${suffix}`;
        });
      }
      if (text !== before) {
        replacementsCount += before.split(item.from).length - 1;
      }
    }
    if (text !== original) {
      fs.writeFileSync(file, text);
      changedFiles += 1;
      console.log(`updated imports: ${rel(file)}`);
    }
  }

  console.log(`updated ts files: ${changedFiles}`);
  console.log(`basename replacements: ${replacementsCount}`);
}

function moveFiles(entries) {
  for (const entry of entries) {
    const oldPath = abs(entry.oldFile);
    const newPath = abs(entry.newFile);
    const oldMeta = `${oldPath}.meta`;
    const newMeta = `${newPath}.meta`;

    fs.mkdirSync(path.dirname(newPath), { recursive: true });
    fs.renameSync(oldPath, newPath);
    fs.renameSync(oldMeta, newMeta);
    console.log(`renamed: ${entry.oldFile} -> ${entry.newFile}`);
  }
}

function main() {
  const entries = readMap();
  ensureUnique(entries);
  replaceImportBasenames(entries);
  const pendingEntries = getPendingEntries(entries);

  if (pendingEntries.length === 0) {
    console.log('source obfuscation already applied');
    return;
  }

  replaceImportBasenames(pendingEntries);
  moveFiles(pendingEntries);
  console.log(`source obfuscation applied: ${pendingEntries.length} files`);
}

main();
