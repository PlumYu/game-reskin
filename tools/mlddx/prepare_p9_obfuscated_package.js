const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const stableManifestPath = path.join(root, 'build', 'wechatgame-mlddx-obf', 'obfuscation-manifest.json');

const p9PropertyNames = [
  'submitCoreRanks',
  'rankTypeToMetric',
  'rankTypeToScope',
  'clearTimer',
  'maxDateString',
  'requireBackend',
  'requireAvailableBackend',
  'onUserInteraction',
  'checkIdle',
  'canRequestInterstitial',
  'reportFpsProbe',
  'drainCounters',
  'getMemoryText',
  'toMb',
  'loadMenuBgm',
  'loadLevelBgm',
  'playBgmInternal',
  'playBgmCocos',
  'scheduleBgmRetry',
  'stopAllBgm',
  'getMiniGameApi',
  'isMiniGameRuntime',
  'vibrateShortHeavy',
  'vibrateShortWithoutType',
  'loadClip',
  'ensureAudioSource',
  'ensureBgmSource',
  'bindGlobalAudioUnlock',
  'onGlobalAudioTouch',
  'bindMiniGameLifecycleAudioResume',
  'applyMiniGameAudioOptions',
  'canPlay',
  'readBool',
  'writeBool',
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extendRegex(baseRegex, names) {
  const match = /^\^\(\?:(.*)\)\$$/s.exec(baseRegex);
  if (!match) throw new Error('Unexpected stable property regex shape');
  const additions = Array.from(new Set(names)).map(escapeRegExp).join('|');
  return `^(?:${match[1]}|${additions})$`;
}

function addOption(args, flag, value) {
  args.push(flag, String(value));
}

function addBoolean(args, enabled, flag) {
  if (enabled) args.push(flag);
}

function main() {
  if (!fs.existsSync(stableManifestPath)) {
    throw new Error(`Missing stable manifest: ${stableManifestPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(stableManifestPath, 'utf8'));
  const options = manifest.options || {};
  const p9Regex = extendRegex(options.manglePropertiesRegex || '', p9PropertyNames);

  const args = [
    'tools/mlddx/prepare_wechat_obfuscated_package.js',
    '--source',
    'build/wechatgame-mlddx',
    '--output',
    'build/wechatgame-mlddx-p9-obf',
    '--control-flow',
  ];

  addOption(args, '--control-flow-threshold', options.controlFlowThreshold);
  addBoolean(args, options.splitStrings, '--split-strings');
  addOption(args, '--split-strings-chunk-length', options.splitStringsChunkLength);
  addBoolean(args, options.deadCodeInjection, '--dead-code');
  addOption(args, '--dead-code-threshold', options.deadCodeInjectionThreshold);
  addBoolean(args, options.transformObjectKeys, '--transform-object-keys');
  addBoolean(args, options.numbersToExpressions, '--numbers-to-expressions');
  addOption(args, '--mangle-properties-regex', p9Regex);
  args.push('--no-rename-properties');
  addBoolean(args, options.stringArrayCallsTransform, '--string-array-calls-transform');
  addOption(args, '--string-array-calls-transform-threshold', options.stringArrayCallsTransformThreshold);
  addOption(args, '--string-array-threshold', options.stringArrayThreshold);
  addBoolean(args, options.stringArrayWrappersChainedCalls, '--string-array-wrappers-chained-calls');
  addOption(args, '--string-array-wrappers-count', options.stringArrayWrappersCount);
  addOption(args, '--string-array-wrappers-parameters-max-count', options.stringArrayWrappersParametersMaxCount);
  addOption(args, '--string-array-wrappers-type', options.stringArrayWrappersType);
  addOption(args, '--seed', options.seed);

  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: 'inherit',
    shell: false,
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`P9 candidate generation failed with exit code ${result.status}`);
  }
}

main();
