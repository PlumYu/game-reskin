const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const assetsRoot = path.join(root, 'assets');

const remotePrefixes = [
  'audio/',
  'configs/',
  'images/',
  'characters/',
  'guide/',
  'effects/',
  'balloon_atlas',
];

function listFiles(dir, predicate, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      listFiles(full, predicate, result);
    } else if (entry.isFile() && predicate(full)) {
      result.push(full);
    }
  }
  return result;
}

function toRel(file) {
  return path.relative(root, file).replace(/\\/g, '/');
}

function isRemotePath(assetPath) {
  return remotePrefixes.some(prefix => assetPath.startsWith(prefix));
}

function candidateRoots(assetPath) {
  if (isRemotePath(assetPath)) {
    return [
      path.join(assetsRoot, 'BootstrapBundle', assetPath),
      path.join(assetsRoot, 'RemoteBundle', assetPath),
    ];
  }
  return [path.join(assetsRoot, 'resources', assetPath)];
}

function existsWithExt(base, extensions) {
  return extensions.some(ext => fs.existsSync(`${base}${ext}`));
}

function checkSprite(assetPath) {
  return candidateRoots(assetPath).some(base => existsWithExt(base, ['.png', '.jpg', '.jpeg', '.webp']));
}

function checkDir(assetPath) {
  return candidateRoots(assetPath).some(base => fs.existsSync(base) && fs.statSync(base).isDirectory());
}

function checkJson(assetPath) {
  return candidateRoots(assetPath).some(base => fs.existsSync(`${base}.json`));
}

function checkAudio(assetPath) {
  return candidateRoots(assetPath).some(base => existsWithExt(base, ['.mp3', '.wav', '.ogg']));
}

const checkers = {
  loadSpriteFrame: checkSprite,
  loadSpriteFrameDir: checkDir,
  loadJson: checkJson,
  loadAudio: checkAudio,
};

const callPattern = /AssetService\.(loadSpriteFrameDir|loadSpriteFrame|loadJson|loadAudio)\(\s*(['"])([^'"]+)\2/g;
const failures = [];
let checked = 0;

for (const file of listFiles(assetsRoot, item => item.endsWith('.ts'))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(callPattern)) {
    const method = match[1];
    const assetPath = match[3];
    checked += 1;
    if (!checkers[method](assetPath)) {
      failures.push(`${toRel(file)}: ${method} missing ${assetPath}`);
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  throw new Error(`Missing fixed AssetService paths: ${failures.length}`);
}

console.log(`assetservice fixed paths ok: ${checked}`);
