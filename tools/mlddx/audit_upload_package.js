const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const packageDir = path.resolve(root, process.argv[2] || 'build/wechatgame-mlddx-obf');

const forbiddenExtensions = new Set(['.map', '.ts', '.tsx', '.md', '.txt', '.log', '.bak', '.tmp', '.cache', '.meta']);
const suspiciousNamePatterns = [
  /project\.private/i,
  /obfusc/i,
  /manifest/i,
  /codex/i,
  /prepare_/i,
  /source.?map/i,
  /backup/i,
  /\.old$/i,
  /\.bak$/i,
];
const sensitiveTextMarkers = [
  'E:\\',
  'E:/',
  'C:\\',
  'C:/',
  'Users\\',
  '/Users/',
  'PlumYu',
  '.codex',
  'mlddx-obf-work',
  'game-reskin',
  'obfuscation-manifest',
  'project.private.config',
  'sourceMappingURL',
  'webpack://',
  'javascript-obfuscator',
  'prepare_p',
];
const sensitiveTextPatterns = [
  /chunks:\/\/\/_virtual\/(?!builtin-pipeline(?:-settings|-types)?\.ts\b)[A-Za-z0-9_$.-]+\.ts/g,
];
const readableSourceMarkers = [
  'CatHomeMenuPanel',
  'CatGlobalHud',
  'CatLevelVictoryPanel',
  'WechatPlatform',
  'BytedancePlatform',
  'CloudSyncService',
  'RewardService',
  'AssetService',
  'GameApp',
  'UserData',
  'UIManager',
  'UIBuilder',
  'CatHideout',
];

function slash(value) {
  return value.replace(/\\/g, '/');
}

function listFiles(dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...listFiles(full));
    } else if (entry.isFile()) {
      result.push(full);
    }
  }
  return result;
}

function isTextLike(file) {
  const ext = path.extname(file).toLowerCase();
  return ['.js', '.json', '.txt', '.xml', '.html', '.css'].includes(ext);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function scanText(files, markers) {
  const hits = [];
  for (const file of files) {
    if (!isTextLike(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    const relativePath = slash(path.relative(packageDir, file));
    for (const marker of markers) {
      if (text.includes(marker)) {
        hits.push({ path: relativePath, marker });
      }
    }
  }
  return hits;
}

function scanTextPatterns(files, patterns) {
  const hits = [];
  for (const file of files) {
    if (!isTextLike(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    const relativePath = slash(path.relative(packageDir, file));
    for (const pattern of patterns) {
      pattern.lastIndex = 0;
      const match = pattern.exec(text);
      if (match) {
        hits.push({ path: relativePath, marker: match[0] });
      }
    }
  }
  return hits;
}

function shouldScanBusinessReadableMarkers(file) {
  const rel = slash(path.relative(packageDir, file));
  return rel === 'assets/main/index.js';
}

function main() {
  if (!fs.existsSync(packageDir)) {
    throw new Error(`Missing package dir: ${packageDir}`);
  }

  const files = listFiles(packageDir);
  const totalBytes = files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  const extensionCounts = {};
  const badFiles = [];
  const suspiciousNames = [];

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const rel = slash(path.relative(packageDir, file));
    extensionCounts[ext || '<none>'] = (extensionCounts[ext || '<none>'] || 0) + 1;
    if (forbiddenExtensions.has(ext)) badFiles.push(rel);
    if (suspiciousNamePatterns.some((pattern) => pattern.test(path.basename(file)))) {
      suspiciousNames.push(rel);
    }
  }

  const projectConfigPath = path.join(packageDir, 'project.config.json');
  const settingsPath = path.join(packageDir, 'src', 'settings.json');
  const projectConfig = fs.existsSync(projectConfigPath) ? readJson(projectConfigPath) : null;
  const settings = fs.existsSync(settingsPath) ? readJson(settingsPath) : null;
  const sensitiveTextHits = [
    ...scanText(files, sensitiveTextMarkers),
    ...scanTextPatterns(files, sensitiveTextPatterns),
  ];
  const readableSourceHits = scanText(files.filter(shouldScanBusinessReadableMarkers), readableSourceMarkers);

  const result = {
    packageDir,
    fileCount: files.length,
    totalBytes,
    totalMb: Number((totalBytes / 1024 / 1024).toFixed(2)),
    extensionCounts,
    badFiles,
    suspiciousNames,
    textHits: sensitiveTextHits,
    readableSourceHits,
    config: {
      hasProjectConfig: !!projectConfig,
      hasPrivateConfig: fs.existsSync(path.join(packageDir, 'project.private.config.json')),
      hasObfuscationManifest: fs.existsSync(path.join(packageDir, 'obfuscation-manifest.json')),
      uploadWithSourceMap: projectConfig?.setting?.uploadWithSourceMap,
      appIdPresent: !!projectConfig?.appid,
      projectName: projectConfig?.projectname || '',
      compileType: projectConfig?.compileType || '',
      engineDebug: settings?.engine?.debug,
    },
  };

  console.log(JSON.stringify(result, null, 2));

  const failures = [];
  if (badFiles.length > 0) failures.push('forbidden file extensions present');
  if (suspiciousNames.length > 0) failures.push('suspicious file names present');
  if (sensitiveTextHits.length > 0) failures.push('sensitive text markers present');
  if (readableSourceHits.length > 0) failures.push('readable source markers present');
  if (!projectConfig) failures.push('missing project.config.json');
  if (projectConfig?.setting?.uploadWithSourceMap !== false) failures.push('uploadWithSourceMap is not false');
  if (settings?.engine?.debug !== false) failures.push('engine.debug is not false');
  if (result.config.hasPrivateConfig) failures.push('project.private.config.json present');
  if (result.config.hasObfuscationManifest) failures.push('obfuscation-manifest.json present');
  if (failures.length > 0) {
    throw new Error(`upload audit failed: ${failures.join('; ')}`);
  }
}

main();
