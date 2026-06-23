const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const mapFile = path.join(__dirname, 'source_obfuscation_map.json');
const assetsRoot = path.join(root, 'assets');

function rel(fullPath) {
  return path.relative(root, fullPath).replace(/\\/g, '/');
}

function abs(relativePath) {
  return path.join(root, relativePath);
}

function walkFiles(dir, predicate, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (entry.isFile() && predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

function fileBase(relativePath) {
  return path.basename(relativePath, '.ts');
}

function currentPath(entries, relativePath) {
  const entry = entries.find(item => item.oldFile === relativePath);
  if (entry && fs.existsSync(abs(entry.newFile))) {
    return entry.newFile;
  }
  return relativePath;
}

function assertFileState(entries) {
  const errors = [];
  for (const entry of entries) {
    const oldPath = abs(entry.oldFile);
    const newPath = abs(entry.newFile);
    const oldMeta = `${oldPath}.meta`;
    const newMeta = `${newPath}.meta`;

    if (fs.existsSync(oldPath)) errors.push(`old file still exists: ${entry.oldFile}`);
    if (fs.existsSync(oldMeta)) errors.push(`old meta still exists: ${entry.oldFile}.meta`);
    if (!fs.existsSync(newPath)) errors.push(`new file missing: ${entry.newFile}`);
    if (!fs.existsSync(newMeta)) errors.push(`new meta missing: ${entry.newFile}.meta`);
  }
  return errors;
}

function assertNoOldBasenames(entries) {
  const tokenRenamedBases = entries
    .filter(entry => entry.tokenRename !== false)
    .map(entry => fileBase(entry.oldFile));
  const importOnlyBases = entries
    .filter(entry => entry.tokenRename === false)
    .map(entry => fileBase(entry.oldFile));
  const sourceFiles = walkFiles(assetsRoot, file => file.endsWith('.ts') || file.endsWith('.scene') || file.endsWith('.prefab') || file.endsWith('.json'));
  const hits = [];

  for (const file of sourceFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const oldBase of tokenRenamedBases) {
      if (text.includes(oldBase)) {
        hits.push(`${rel(file)} contains ${oldBase}`);
      }
    }
    if (file.endsWith('.ts')) {
      for (const oldBase of importOnlyBases) {
        const importPattern = new RegExp(`from\\s+['"][^'"]*${oldBase}['"]`, 'g');
        if (importPattern.test(text)) {
          hits.push(`${rel(file)} imports ${oldBase}`);
        }
      }
    }
  }

  return hits;
}

function assertStableSceneContracts(entries) {
  const checks = [
    [currentPath(entries, 'assets/GameBoard/CatHideoutBoard.ts'), "@ccclass('DrawGrid')"],
    [currentPath(entries, 'assets/Core/UIManager.ts'), "@ccclass('UIManager')"],
    ['assets/scene.scene', '"_name": "DrawGrid"'],
    ['assets/scene.scene', '"handler": "useHint"'],
    ['assets/scene.scene', '"handler": "showHint"'],
    ['assets/scene.scene', '"handler": "clearMarkers"'],
    ['assets/scene.scene', '"handler": "toggleCoordinates"'],
  ];
  const errors = [];

  for (const [relativePath, needle] of checks) {
    const full = abs(relativePath);
    if (!fs.existsSync(full)) {
      errors.push(`contract file missing: ${relativePath}`);
      continue;
    }
    const text = fs.readFileSync(full, 'utf8');
    if (!text.includes(needle)) {
      errors.push(`contract missing in ${relativePath}: ${needle}`);
    }
  }

  return errors;
}

function main() {
  const parsed = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
  const entries = parsed.entries || [];
  const errors = [
    ...assertFileState(entries),
    ...assertNoOldBasenames(entries),
    ...assertStableSceneContracts(entries),
  ];

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(error);
    }
    throw new Error(`source obfuscation check failed: ${errors.length}`);
  }

  console.log(`source obfuscation ok: ${entries.length} renamed modules`);
}

main();
