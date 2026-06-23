const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const assetsRoot = path.join(root, 'assets');
const sceneFile = path.join(assetsRoot, 'scene.scene');

function walkFiles(dir, predicate, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, result);
    } else if (entry.isFile() && predicate(full)) {
      result.push(full);
    }
  }
  return result;
}

function toRelative(fullPath) {
  return path.relative(root, fullPath).replace(/\\/g, '/');
}

function collectMetaUuids() {
  const uuidToMeta = new Map();
  const metaFiles = walkFiles(assetsRoot, file => file.endsWith('.meta'));

  for (const metaFile of metaFiles) {
    let meta;
    try {
      meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    } catch (error) {
      console.warn(`skip invalid meta ${toRelative(metaFile)}: ${error.message}`);
      continue;
    }

    const add = (uuid, label) => {
      if (typeof uuid === 'string' && uuid.length > 0) {
        uuidToMeta.set(uuid, `${toRelative(metaFile)}${label ? `#${label}` : ''}`);
      }
    };

    add(meta.uuid, '');
    const subMetas = meta.subMetas || {};
    for (const [name, subMeta] of Object.entries(subMetas)) {
      add(subMeta && subMeta.uuid, name);
      const nested = (subMeta && subMeta.subMetas) || {};
      for (const [nestedName, nestedMeta] of Object.entries(nested)) {
        add(nestedMeta && nestedMeta.uuid, `${name}/${nestedName}`);
      }
    }
  }

  return uuidToMeta;
}

function buildNodePaths(scene) {
  const names = new Map();
  const parents = new Map();

  scene.forEach((item, index) => {
    if (item && item.__type__ === 'cc.Node') {
      names.set(index, item._name || `(node ${index})`);
      if (item._parent && Number.isInteger(item._parent.__id__)) {
        parents.set(index, item._parent.__id__);
      }
    }
  });

  const pathCache = new Map();
  const getPath = index => {
    if (pathCache.has(index)) return pathCache.get(index);
    const name = names.get(index) || `(object ${index})`;
    const parent = parents.get(index);
    const value = Number.isInteger(parent) && names.has(parent)
      ? `${getPath(parent)}/${name}`
      : name;
    pathCache.set(index, value);
    return value;
  };

  const componentNode = new Map();
  scene.forEach((item, index) => {
    if (!item || typeof item.__type__ !== 'string') return;
    if (!item.__type__.startsWith('cc.') || item.__type__ === 'cc.Node') return;
    if (item.node && Number.isInteger(item.node.__id__)) {
      componentNode.set(index, item.node.__id__);
    }
  });

  return { getPath, componentNode };
}

function findUuidRefs(value, visit) {
  const scan = (node, trail) => {
    if (!node || typeof node !== 'object') return;
    if (typeof node.__uuid__ === 'string') {
      visit(node.__uuid__, trail);
    }
    if (Array.isArray(node)) {
      node.forEach((child, index) => scan(child, `${trail}[${index}]`));
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key === '__uuid__') continue;
      scan(child, trail ? `${trail}.${key}` : key);
    }
  };
  scan(value, '');
}

function main() {
  const uuidToMeta = collectMetaUuids();
  const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'));
  const { getPath, componentNode } = buildNodePaths(scene);
  const refs = [];

  scene.forEach((item, index) => {
    findUuidRefs(item, (uuid, trail) => {
      const nodeIndex = componentNode.get(index);
      refs.push({
        uuid,
        ownerIndex: index,
        ownerType: item && item.__type__ ? item.__type__ : typeof item,
        nodePath: Number.isInteger(nodeIndex) ? getPath(nodeIndex) : '',
        trail,
        meta: uuidToMeta.get(uuid) || null,
      });
    });
  });

  const missing = refs.filter(ref => !ref.meta);
  const resolved = refs.length - missing.length;

  console.log(`scene uuid refs: ${refs.length}`);
  console.log(`resolved refs: ${resolved}`);
  console.log(`missing refs: ${missing.length}`);

  if (missing.length > 0) {
    for (const ref of missing) {
      console.log([
        `missing ${ref.uuid}`,
        `owner=${ref.ownerType}#${ref.ownerIndex}`,
        ref.nodePath ? `node=${ref.nodePath}` : 'node=(none)',
        `field=${ref.trail}`,
      ].join(' | '));
    }
    process.exitCode = 1;
  }
}

main();
