const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  const args = {
    packageDir: 'build/wechatgame-mlddx-u1-obf',
    ossRoot: 'oss-upload/mlddx',
    server: 'https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/',
    bundles: ['remote', 'bootstrap'],
    urlCheck: false,
  };

  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--package') {
      args.packageDir = requireValue(argv, ++index, arg);
    } else if (arg === '--oss-root') {
      args.ossRoot = requireValue(argv, ++index, arg);
    } else if (arg === '--server') {
      args.server = requireValue(argv, ++index, arg);
    } else if (arg === '--bundles') {
      args.bundles = requireValue(argv, ++index, arg).split(',').map((item) => item.trim()).filter(Boolean);
    } else if (arg === '--url-check') {
      args.urlCheck = requireValue(argv, ++index, arg) === 'true';
    } else if (arg === '--help') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (args.bundles.length === 0) {
    throw new Error('--bundles must include at least one bundle name');
  }

  return args;
}

function requireValue(argv, index, flag) {
  const value = argv[index];
  if (!value || value.startsWith('--')) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

function printHelp() {
  console.log([
    'Usage:',
    '  node tools/mlddx/prepare_remote_upload_candidate.js [options]',
    '',
    'Options:',
    '  --package <dir>     Candidate package directory.',
    '  --oss-root <dir>    Local OSS staging root. Default: oss-upload/mlddx',
    '  --server <url>      Cocos asset server root.',
    '  --bundles <names>   Comma-separated bundles moved to Cocos remote.',
    '  --url-check <bool>  DevTools URL check setting. Default: false',
  ].join('\n'));
}

function ensureInside(parent, child) {
  const parentPath = path.resolve(parent);
  const childPath = path.resolve(child);
  if (childPath !== parentPath && !childPath.startsWith(parentPath + path.sep)) {
    throw new Error(`Refusing path outside ${parentPath}: ${childPath}`);
  }
  return childPath;
}

function copyDir(source, target) {
  if (!fs.existsSync(source) || !fs.statSync(source).isDirectory()) {
    throw new Error(`Missing directory: ${source}`);
  }
  fs.rmSync(target, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true });
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function normalizeServer(value) {
  return value.endsWith('/') ? value : `${value}/`;
}

function dirBytes(dirPath) {
  let total = 0;
  if (!fs.existsSync(dirPath)) return total;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const entryPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      total += dirBytes(entryPath);
    } else if (entry.isFile()) {
      total += fs.statSync(entryPath).size;
    }
  }
  return total;
}

function copyLocalBundleScript(packageDir, bundleName, sourceBundleDir) {
  const sourceScript = path.join(sourceBundleDir, 'index.js');
  if (!fs.existsSync(sourceScript)) {
    throw new Error(`Missing local bundle script source: ${sourceScript}`);
  }

  const targetScript = path.join(packageDir, 'src', 'bundle-scripts', bundleName, 'index.js');
  fs.mkdirSync(path.dirname(targetScript), { recursive: true });
  fs.copyFileSync(sourceScript, targetScript);
}

function prepareBundle(packageDir, ossRoot, bundleName) {
  const sourceBundleDir = path.join(packageDir, 'assets', bundleName);
  if (!fs.existsSync(sourceBundleDir)) {
    throw new Error(`Missing local bundle before remote staging: ${sourceBundleDir}`);
  }

  copyLocalBundleScript(packageDir, bundleName, sourceBundleDir);

  const targetBundleDir = ensureInside(ossRoot, path.join(ossRoot, 'remote', bundleName));
  copyDir(sourceBundleDir, targetBundleDir);

  fs.rmSync(sourceBundleDir, { recursive: true, force: true });
  return {
    bundleName,
    stagedDir: targetBundleDir,
    stagedBytes: dirBytes(targetBundleDir),
  };
}

function updateSettings(packageDir, bundles, server) {
  const settingsPath = path.join(packageDir, 'src', 'settings.json');
  const settings = readJson(settingsPath);
  if (!settings.assets) {
    throw new Error(`settings.assets missing in ${settingsPath}`);
  }

  settings.assets.server = normalizeServer(server);
  settings.assets.remoteBundles = bundles;
  settings.assets.subpackages = [];

  writeJson(settingsPath, settings);
}

function updateGameJson(packageDir) {
  const gameJsonPath = path.join(packageDir, 'game.json');
  const gameJson = readJson(gameJsonPath);
  delete gameJson.subpackages;
  delete gameJson.gameSubpackages;
  writeJson(gameJsonPath, gameJson);
}

function updateProjectConfig(packageDir, urlCheck) {
  const projectConfigPath = path.join(packageDir, 'project.config.json');
  if (!fs.existsSync(projectConfigPath)) return;

  const projectConfig = readJson(projectConfigPath);
  projectConfig.setting = projectConfig.setting || {};
  projectConfig.setting.uploadWithSourceMap = false;
  projectConfig.setting.urlCheck = urlCheck;
  writeJson(projectConfigPath, projectConfig);
}

function removeNonRuntimeFiles(packageDir) {
  for (const name of ['project.private.config.json', 'obfuscation-manifest.json']) {
    const target = path.join(packageDir, name);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
    }
  }
}

function validatePackage(packageDir, bundles) {
  const mainDir = path.join(packageDir, 'assets', 'main');
  if (!fs.existsSync(mainDir)) {
    throw new Error(`assets/main must remain local: ${mainDir}`);
  }

  for (const bundleName of bundles) {
    const localBundle = path.join(packageDir, 'assets', bundleName);
    if (fs.existsSync(localBundle)) {
      throw new Error(`Bundle should have been removed from local package: ${localBundle}`);
    }

    const localScript = path.join(packageDir, 'src', 'bundle-scripts', bundleName, 'index.js');
    if (!fs.existsSync(localScript)) {
      throw new Error(`Missing required local bundle script: ${localScript}`);
    }
  }
}

function main() {
  const args = parseArgs(process.argv);
  const packageDir = path.resolve(root, args.packageDir);
  const ossRoot = path.resolve(root, args.ossRoot);

  if (!fs.existsSync(packageDir) || !fs.statSync(packageDir).isDirectory()) {
    throw new Error(`Package directory does not exist: ${packageDir}`);
  }

  fs.mkdirSync(ossRoot, { recursive: true });
  const staged = args.bundles.map((bundleName) => prepareBundle(packageDir, ossRoot, bundleName));

  updateSettings(packageDir, args.bundles, args.server);
  updateGameJson(packageDir);
  updateProjectConfig(packageDir, args.urlCheck);
  removeNonRuntimeFiles(packageDir);
  validatePackage(packageDir, args.bundles);

  const packageBytes = dirBytes(packageDir);
  console.log(`remote upload candidate ready: ${path.relative(root, packageDir)}`);
  console.log(`local package bytes: ${packageBytes}`);
  for (const item of staged) {
    console.log(`staged ${item.bundleName}: ${path.relative(root, item.stagedDir)} (${item.stagedBytes} bytes)`);
  }
}

main();
