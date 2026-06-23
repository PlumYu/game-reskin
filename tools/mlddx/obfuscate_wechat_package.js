const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const DEFAULT_SOURCE = 'build/wechatgame-mlddx';
const DEFAULT_OUTPUT = 'build/wechatgame-mlddx-obf';

const PROTECTED_ROOT_JS = new Set([
  'application.js',
  'engine-adapter.js',
  'first-screen.js',
  'game.js',
  'web-adapter.js',
  'cocos-js/cc.js',
  'src/import-map.js',
  'src/polyfills.bundle.js',
  'src/system.bundle.js',
]);

const RESERVED_NAMES = [
  'System',
  'cc',
  'cclegacy',
  'wx',
  'tt',
  'globalThis',
  'window',
  'console',
  'require',
  'module',
  'exports',
  'Promise',
  'Symbol',
  'Object',
  'Array',
  'Date',
  'Math',
  'Number',
  'String',
  'Boolean',
  'JSON',
  'RegExp',
  'Error',
  'TypeError',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
];

const PROPERTY_RENAME_RESERVED_NAMES = [
  '^_.*$',
  '^(?:prototype|constructor|default|value|length|name|message|stack)$',
  '^(?:then|catch|finally|resolve|reject|success|fail|complete|callback|errMsg)$',
  '^(?:node|parent|children|active|activeInHierarchy|isValid|uuid|layer|position|worldPosition|scale|angle|eulerAngles|siblingIndex)$',
  '^(?:x|y|z|r|g|b|a|width|height|left|right|top|bottom|minX|maxX|minY|maxY)$',
  '^(?:string|fontSize|lineHeight|color|isBold|horizontalAlign|verticalAlign|overflow|spriteFrame|sizeMode|trim|fillColor|strokeColor|lineWidth|enabled|opacity)$',
  '^(?:getComponent|addComponent|getChildByName|setPosition|setScale|setContentSize|setSiblingIndex|destroy|removeFromParent|on|off|emit|schedule|scheduleOnce|unschedule)$',
  '^(?:load|show|hide|close|open|onClose|offClose|onError|offError|createRewardedVideoAd|createInterstitialAd|login|shareAppMessage|getSystemInfoSync|getDeviceInfo)$',
  '^(?:appid|setting|uploadWithSourceMap|engine|debug|deviceOrientation|openDataContext|subpackages|gameSubpackages|plugins)$',
  '^(?:level|stamina|coin|coins|firstGame|freeSurvivalTime|dailyChallengeFreeUsed|lastLoginDate|adStaminaUsedToday)$',
  '^(?:gameMode|isStartGame|survivalBestRound|survivalReviveTime|survivalIsWin|survivalSettlementPassLevel|survivalSettlementFoundTargetNum|survivalSettlementUseTime|survivalSettlementStaminaReward)$',
  '^(?:dailyChallengeReviveTime|dailyChallengeIsWin|dailyChallengeStreak|dailyChallengeDate|foundTargetNum|useTime|passLevel|totalCoins|currentLevel)$',
  '^(?:init|start|update|lateUpdate|onLoad|onEnable|onDisable|onDestroy|onClick|clickEvents)$',
  '^(?:buildUI|refreshUI|refreshData|syncLayout|setMode|setData|showPanel|hidePanel|closeAndOpen|enterSurvivalMode|startSurvivalMode|restartSurvival|startDailyChallengeMode)$',
  '^(?:requestReward|grantHintUnlockReward|loadSpriteFrame|loadSpriteFrameDir|sortSpriteFrames|setGameUIVisible|reStartGame|saveGameData|loadGameData)$',
];

const TERSER_PROPERTY_MANGLE_RESERVED = [
  'prototype',
  'constructor',
  'default',
  'value',
  'length',
  'name',
  'message',
  'stack',
  'then',
  'catch',
  'finally',
  'resolve',
  'reject',
  'success',
  'fail',
  'complete',
  'callback',
  'errMsg',
  'node',
  'parent',
  'children',
  'active',
  'activeInHierarchy',
  'isValid',
  'uuid',
  'layer',
  'position',
  'worldPosition',
  'scale',
  'angle',
  'eulerAngles',
  'siblingIndex',
  'x',
  'y',
  'z',
  'r',
  'g',
  'b',
  'a',
  'width',
  'height',
  'left',
  'right',
  'top',
  'bottom',
  'minX',
  'maxX',
  'minY',
  'maxY',
  'string',
  'fontSize',
  'lineHeight',
  'color',
  'isBold',
  'horizontalAlign',
  'verticalAlign',
  'overflow',
  'spriteFrame',
  'sizeMode',
  'trim',
  'fillColor',
  'strokeColor',
  'lineWidth',
  'enabled',
  'opacity',
  'getComponent',
  'addComponent',
  'getChildByName',
  'setPosition',
  'setScale',
  'setContentSize',
  'setSiblingIndex',
  'destroy',
  'removeFromParent',
  'on',
  'off',
  'emit',
  'schedule',
  'scheduleOnce',
  'unschedule',
  'load',
  'show',
  'hide',
  'close',
  'open',
  'onClose',
  'offClose',
  'onError',
  'offError',
  'createRewardedVideoAd',
  'createInterstitialAd',
  'login',
  'shareAppMessage',
  'getSystemInfoSync',
  'getDeviceInfo',
  'appid',
  'setting',
  'uploadWithSourceMap',
  'engine',
  'debug',
  'deviceOrientation',
  'openDataContext',
  'subpackages',
  'gameSubpackages',
  'plugins',
  'graphics',
  'targetSpriteFrame',
  'targetIdle1Frames',
  'targetIdle2Frames',
  'targetFoundFrames',
  'celebrationTargetSpriteFrame',
  'winSpriteFrame',
  'loseSpriteFrame',
  'levelLabel',
  'heartContainer',
  'coinLabel',
  'remainingTargetsLabel',
  'hintPanelNode',
  'gridSize',
];

const INTERNAL_REVIEW_NAME_RENAMES = [
  'WechatPlatform',
  'BytedancePlatform',
  'BrowserPlatform',
  'WechatCloudBackend',
  'CloudConfig',
  'CloudSyncService',
  'RewardService',
  'GameApp',
  'UserData',
  'AssetService',
  'ThemeProfile',
  'CatHideoutBoard',
  'CatHomeMenuPanel',
  'CatGlobalHud',
  'CatLevelVictoryPanel',
  'CatStaminaShopPanel',
  'AntiAddictionPanel',
  'DailyChallengeOverPanel',
  'FailPanel',
  'GuidePanel',
  'MainPanel',
  'PopupPanel',
  'PowerPanel',
  'PrivacyPanel',
  'RankPanel',
  'SettingPanel',
  'SkinPanel',
  'SurvivalOverPanel',
  'WinPanel',
  'BalloonXOverlay',
  'GuideOverlay',
  'HintPurchaseOverlay',
  'HintPurchasePanel',
  'HintPurchaseToast',
  'HintPurchaseVisualPanel',
  'JellyEffectOverlay',
  'SurvivalFoundTargetsPanel',
  'SurvivalOverCelebration',
  'SurvivalOverOverlay',
  'TopHud',
  'VictoryCelebration',
  'VictoryCelebrationOverlay',
  'SettlementMenuIdleMascotVisual',
  'TargetVisual',
  'VictoryTargetVisual',
  'TimeToast',
  'HideoutFeedback',
  'HideoutRoundTitle',
  'HideoutTheme',
  'HideoutToast',
  'CatFound',
  'emptyHideout',
  'getHideoutRoundTitle',
  'playCatFound',
  'DebugLevel',
  'debugPanel',
  'debugPanelNode',
  'debugLevelEditBox',
  'debugStatusLabel',
  'setDebugLevelLoadStatus',
  'onDebugJumpButtonClick',
  'UIConfig',
  'UIConfigMap',
  'UIID',
  'UILayer',
  'UIManager',
  'UIBuilder',
  'GameMode',
  'GlobalHudMode',
  'LevelConfig',
  'applyLevelConfig',
  'getAnimConfig',
  'getEarlyMainLevelConfig',
  'isValidLevelConfig',
  'generateRandomLevel',
  'DailyChallengeLevel',
  'generateDailyChallengeLevel',
  'getDailyChallengeLevelPath',
  'getDailyChallengeStagePath',
  'loadDailyChallengeLevel',
  'enterDailyChallengeMode',
  'startDailyChallengeMode',
  'onDailyChallengeClick',
  'onDailyChallengeRestart',
  'onDailyChallengeReturnMenu',
  'refreshDailyChallengeCard',
  'updateDailyChallengeCountdown',
  'checkAndUpdateDailyChallengeStreak',
  'setDailyChallengeSplashUI',
  'enterSurvivalMode',
  'startSurvivalMode',
  'getSurvivalStaminaReward',
  'SurvivalRewardRow',
  'SurvivalRewardValue',
  'survivalSettlementStaminaReward',
  'requestReward',
  'grantHintUnlockReward',
  'claimSidebarRevisitReward',
  'hasClaimedSidebarRevisitRewardToday',
  'baseStaminaReward',
  'getBaseStaminaReward',
  'staminaRewardLabel',
  'VictoryRewardCoin',
  'winRewardCoins',
  'playRewardFlyAnimation',
  'createRewardButton',
  'createRewardHero',
  'createRewardRow',
  'drawRewardHeroSurface',
  'PlatformBase',
  'pendingPlatformBootstrap',
  'applyBrowserLaunchParams',
  'checkPlatform',
  'initPlatform',
  'createCloudBackend',
  'requireAvailableBackend',
  'requireBackend',
  'loadLocalAdConfig',
  'traceSeq',
  'logCacheStats',
  'onDebugTutorialButtonClick',
  'GlobalCoinHud',
  'GlobalStaminaHud',
  'GlobalHud',
  'GlobalHudImagePillSurface',
  'refreshGlobalHudCoin',
  'isGlobalHudNode',
  'TiliManager',
  'globalHud',
  'mainPanel',
  'uiManager',
  'tiliManager',
  'bgOverlay',
  'getPanel',
  'ensureUIManager',
  'drawGlassGridOverlay',
  'HintUnlockGuideOverlay',
  'HintUnlockGuidePanel',
  'SceneHintGuideFinger',
  'GuideHintEntry',
  'HintCountBadge',
  'HintCountLabel',
  'SurvivalExitConfirmOverlay',
  'SurvivalSettlementOverlay',
  'createAntiAddictionPanel',
  'createDailyChallengeOverPanel',
  'createFailPanel',
  'createGuidePanel',
  'createMainPanel',
  'createPopupPanel',
  'createPowerPanel',
  'createPrivacyPanel',
  'createRankPanel',
  'createSettingPanel',
  'createSkinPanel',
  'createSurvivalOverPanel',
  'createWinPanel',
  'showAntiAddictionPanel',
  'showPrivacyPanel',
  'openRankPanel',
  'openHintPurchasePanel',
  'closeHintPurchasePanel',
  'closeHintUnlockGuidePanel',
  'finishHintApplyPanel',
  'refreshHintPurchasePanel',
  'setupHintPanel',
  'renderHintOverlay',
  'configureGlobalGameplayHud',
  'ensureGlobalHud',
  'refreshCoinHud',
  'refreshMainPanelStamina',
  'refreshStaminaHud',
  'refreshTimedChallengeHud',
  'getLevelModeTopHudRows',
  'shouldUseLevelTopHudRows',
  'layoutHud',
  'scaleHud',
  'buildHud',
  'buildToolbar',
  'buildGuideOverlay',
  'clearGuideOverlay',
  'createFullScreenOverlay',
  'staticBoard',
  'invalidateStaticBoard',
  'renderStaticBoard',
  'destroySurvivalFoundTargetsPanel',
  'ensureSurvivalFoundTargetsPanel',
  'updateBalloonXOverlay',
  'updateHintBalloonPreviewXOverlay',
  'updateJellyEffectOverlay',
  'loadBalloonAssets',
  'balloonAssets',
  'addButtonFeedback',
  'ensureSceneHintGuideFinger',
  'setupDebugJumpPanel',
  'syncDebugJumpPanel',
  'prepareLevelHideoutTheme',
  'showCellHideoutFeedback',
  'showHideoutToast',
  'playEmptyHideout',
  'installWinPanelCelebration',
  'installDrawGridAssets',
  'installDrawGridHintOverlay',
  'installDrawGridFeedback',
  'installDrawGridHud',
  'installDrawGridHints',
  'installDrawGridRenderer',
  'installDrawGridGuide',
  'installDrawGridModes',
  'installDrawGridToolbar',
];

function parseArgs(argv) {
  const args = {
    source: DEFAULT_SOURCE,
    output: DEFAULT_OUTPUT,
    dropConsole: true,
    controlFlow: true,
    controlFlowThreshold: 0.02,
    includeHelperBundle: false,
    includeEmptyBundles: false,
    splitStrings: false,
    splitStringsChunkLength: 10,
    deadCodeInjection: false,
    deadCodeInjectionThreshold: 0.01,
    transformObjectKeys: false,
    numbersToExpressions: false,
    mangleProperties: false,
    manglePropertiesRegex: '',
    renameProperties: false,
    renamePropertiesMode: 'safe',
    stringArrayCallsTransform: true,
    stringArrayCallsTransformThreshold: 0.12,
    stringArrayThreshold: 0.4,
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersCount: 1,
    stringArrayWrappersParametersMaxCount: 2,
    stringArrayWrappersType: 'variable',
    unicodeEscapeSequence: false,
    seed: 20260609,
  };

  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--source') args.source = argv[++index];
    else if (arg === '--output') args.output = argv[++index];
    else if (arg === '--keep-console') args.dropConsole = false;
    else if (arg === '--control-flow') args.controlFlow = true;
    else if (arg === '--no-control-flow') args.controlFlow = false;
    else if (arg === '--control-flow-threshold') args.controlFlowThreshold = Number(argv[++index]);
    else if (arg === '--include-helper-bundle') args.includeHelperBundle = true;
    else if (arg === '--include-empty-bundles') args.includeEmptyBundles = true;
    else if (arg === '--split-strings') args.splitStrings = true;
    else if (arg === '--split-strings-chunk-length') args.splitStringsChunkLength = Number(argv[++index]);
    else if (arg === '--dead-code') args.deadCodeInjection = true;
    else if (arg === '--no-dead-code') args.deadCodeInjection = false;
    else if (arg === '--dead-code-threshold') args.deadCodeInjectionThreshold = Number(argv[++index]);
    else if (arg === '--transform-object-keys') args.transformObjectKeys = true;
    else if (arg === '--no-transform-object-keys') args.transformObjectKeys = false;
    else if (arg === '--numbers-to-expressions') args.numbersToExpressions = true;
    else if (arg === '--no-numbers-to-expressions') args.numbersToExpressions = false;
    else if (arg === '--mangle-properties-regex') {
      args.mangleProperties = true;
      args.manglePropertiesRegex = argv[++index];
    } else if (arg === '--no-mangle-properties') {
      args.mangleProperties = false;
      args.manglePropertiesRegex = '';
    } else if (arg === '--rename-properties-safe') {
      args.renameProperties = true;
      args.renamePropertiesMode = 'safe';
    } else if (arg === '--rename-properties-unsafe') {
      args.renameProperties = true;
      args.renamePropertiesMode = 'unsafe';
    } else if (arg === '--no-rename-properties') {
      args.renameProperties = false;
      args.renamePropertiesMode = 'safe';
    } else if (arg === '--string-array-calls-transform') args.stringArrayCallsTransform = true;
    else if (arg === '--no-string-array-calls-transform') args.stringArrayCallsTransform = false;
    else if (arg === '--string-array-calls-transform-threshold') args.stringArrayCallsTransformThreshold = Number(argv[++index]);
    else if (arg === '--string-array-threshold') args.stringArrayThreshold = Number(argv[++index]);
    else if (arg === '--string-array-wrappers-chained-calls') args.stringArrayWrappersChainedCalls = true;
    else if (arg === '--no-string-array-wrappers-chained-calls') args.stringArrayWrappersChainedCalls = false;
    else if (arg === '--string-array-wrappers-count') args.stringArrayWrappersCount = Number(argv[++index]);
    else if (arg === '--string-array-wrappers-parameters-max-count') args.stringArrayWrappersParametersMaxCount = Number(argv[++index]);
    else if (arg === '--string-array-wrappers-type') args.stringArrayWrappersType = argv[++index];
    else if (arg === '--unicode-escape-sequence') args.unicodeEscapeSequence = true;
    else if (arg === '--seed') args.seed = Number(argv[++index]);
    else if (arg === '--help') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!Number.isFinite(args.controlFlowThreshold) || args.controlFlowThreshold < 0 || args.controlFlowThreshold > 1) {
    throw new Error('--control-flow-threshold must be a number from 0 to 1');
  }
  if (!Number.isFinite(args.splitStringsChunkLength) || args.splitStringsChunkLength < 1) {
    throw new Error('--split-strings-chunk-length must be a positive number');
  }
  if (!Number.isFinite(args.deadCodeInjectionThreshold) || args.deadCodeInjectionThreshold < 0 || args.deadCodeInjectionThreshold > 1) {
    throw new Error('--dead-code-threshold must be a number from 0 to 1');
  }
  if (!Number.isFinite(args.stringArrayCallsTransformThreshold) || args.stringArrayCallsTransformThreshold < 0 || args.stringArrayCallsTransformThreshold > 1) {
    throw new Error('--string-array-calls-transform-threshold must be a number from 0 to 1');
  }
  if (!Number.isFinite(args.stringArrayThreshold) || args.stringArrayThreshold < 0 || args.stringArrayThreshold > 1) {
    throw new Error('--string-array-threshold must be a number from 0 to 1');
  }
  if (!Number.isFinite(args.stringArrayWrappersCount) || args.stringArrayWrappersCount < 1) {
    throw new Error('--string-array-wrappers-count must be a positive number');
  }
  if (!Number.isFinite(args.stringArrayWrappersParametersMaxCount) || args.stringArrayWrappersParametersMaxCount < 1) {
    throw new Error('--string-array-wrappers-parameters-max-count must be a positive number');
  }
  if (!['variable', 'function'].includes(args.stringArrayWrappersType)) {
    throw new Error('--string-array-wrappers-type must be variable or function');
  }
  if (args.mangleProperties) {
    if (!args.manglePropertiesRegex) {
      throw new Error('--mangle-properties-regex requires a pattern');
    }
    try {
      new RegExp(args.manglePropertiesRegex);
    } catch (error) {
      throw new Error(`--mangle-properties-regex is invalid: ${error.message}`);
    }
  }
  if (!['safe', 'unsafe'].includes(args.renamePropertiesMode)) {
    throw new Error('--rename-properties mode must be safe or unsafe');
  }
  if (!Number.isFinite(args.seed)) {
    throw new Error('--seed must be a number');
  }
  return args;
}

function printHelp() {
  console.log([
    'Usage:',
    '  node tools/mlddx/obfuscate_wechat_package.js [options]',
    '',
    'Options:',
    '  --source <dir>                  Source WeChat build package. Default: build/wechatgame-mlddx',
    '  --output <dir>                  Output obfuscated package. Default: build/wechatgame-mlddx-obf',
    '  --keep-console                  Keep console calls for debugging the obfuscated package.',
    '  --control-flow                  Enable control-flow flattening for business JS. Default: enabled',
    '  --no-control-flow               Disable control-flow flattening.',
    '  --control-flow-threshold <0-1>  Control-flow flattening ratio. Default: 0.02',
    '  --include-helper-bundle          Also obfuscate src/chunks/bundle.js.',
    '  --include-empty-bundles          Also obfuscate tiny bundle placeholder index files.',
    '  --split-strings                 Split string literals before string-array processing.',
    '  --split-strings-chunk-length <n> String split chunk length. Default: 10',
    '  --dead-code                     Enable dead-code injection. Default: disabled',
    '  --dead-code-threshold <0-1>     Dead-code injection ratio. Default: 0.01',
    '  --transform-object-keys         Transform object literal keys. Default: disabled',
    '  --numbers-to-expressions        Transform numbers into expressions. Default: disabled',
    '  --mangle-properties-regex <re>  Terser property mangle for names matching the regex.',
    '  --no-mangle-properties          Disable Terser property mangle. Default: disabled',
    '  --rename-properties-safe        Rename safe property identifiers with reserved Cocos/platform keys.',
    '  --rename-properties-unsafe      Rename properties in unsafe mode. Use candidate packages only.',
    '  --no-rename-properties          Disable property rename. Default: disabled',
    '  --string-array-calls-transform  Transform string-array calls through wrapper calls. Default: enabled',
    '  --no-string-array-calls-transform',
    '                                  Disable string-array call transforms.',
    '  --string-array-calls-transform-threshold <0-1>',
    '                                  String-array calls transform ratio. Default: 0.12',
    '  --string-array-threshold <0-1>   String obfuscation ratio. Default: 0.4',
    '  --string-array-wrappers-count <n>',
    '                                  String-array wrappers count. Default: 1',
    '  --string-array-wrappers-parameters-max-count <n>',
    '                                  Max wrapper parameters. Default: 2',
    '  --string-array-wrappers-type <variable|function>',
    '                                  Wrapper type. Default: variable',
    '  --no-string-array-wrappers-chained-calls',
    '                                  Disable chained string-array wrapper calls.',
    '  --unicode-escape-sequence        Emit unicode escape sequences where supported.',
    '  --seed <number>                 Obfuscation seed. Default: 20260609',
  ].join('\n'));
}

function requireTool(packageName) {
  const workspaceToolPath = path.join(root, 'temp', 'obfuscator-tools', 'node_modules', packageName);
  if (fs.existsSync(workspaceToolPath)) {
    return require(workspaceToolPath);
  }

  try {
    return require(packageName);
  } catch (error) {
    throw new Error(
      `${packageName} is required. Run with: npx -p terser@5.31.0 -p javascript-obfuscator@4.1.1 node tools\\mlddx\\obfuscate_wechat_package.js`
    );
  }
}

function ensureInsideRoot(label, target) {
  const resolved = path.resolve(root, target);
  const relative = path.relative(root, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`${label} must stay inside workspace: ${target}`);
  }
  return resolved;
}

function ensureSafeOutput(sourceDir, outputDir) {
  const sourceRelative = slash(path.relative(root, sourceDir));
  const outputRelative = slash(path.relative(root, outputDir));
  if (!sourceRelative.startsWith('build/') || !outputRelative.startsWith('build/')) {
    throw new Error('source and output must be under build/');
  }
  if (!outputRelative.endsWith('-obf')) {
    throw new Error('output directory must end with -obf to avoid overwriting a normal build');
  }
  if (sourceDir === outputDir) {
    throw new Error('source and output must be different directories');
  }
}

function slash(value) {
  return value.replace(/\\/g, '/');
}

function listFiles(dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...listFiles(full));
    else if (entry.isFile()) result.push(full);
  }
  return result;
}

function isProtectedRuntimeFile(relativePath) {
  return PROTECTED_ROOT_JS.has(relativePath);
}

function shouldObfuscateJs(relativePath, options) {
  if (!relativePath.endsWith('.js')) return false;
  if (isProtectedRuntimeFile(relativePath)) return false;
  if (relativePath.startsWith('cocos-js/')) return false;
  if (relativePath.startsWith('src/') && !relativePath.startsWith('src/chunks/')) return false;
  if (relativePath === 'assets/main/index.js') return true;
  if (options.includeHelperBundle && relativePath === 'src/chunks/bundle.js') return true;
  if (
    options.includeEmptyBundles &&
    (
      relativePath === 'assets/bootstrap/index.js' ||
      relativePath === 'assets/remote/index.js' ||
      relativePath === 'assets/resources/index.js'
    )
  ) {
    return true;
  }
  return false;
}

function scrubReadableCocosNames(code) {
  let sequence = 0;
  const names = new Map();
  function mappedName(name) {
    if (!names.has(name)) {
      sequence += 1;
      names.set(name, `m${sequence.toString(36)}_${hashName(name)}`);
    }
    return names.get(name);
  }

  return code.replace(/(_RF\.push\(\{\},\s*["'][^"']+["']\s*,\s*)["']([^"']+)["'](\s*,)/g, (match, prefix, name, suffix) => {
    return `${prefix}"${mappedName(name)}"${suffix}`;
  });
}

function scrubInternalReviewNames(code) {
  let result = code;
  result = result.replace(/\binstallDrawGrid[A-Za-z0-9_]*\b/g, name => `i_${hashName(name)}`);
  for (const name of INTERNAL_REVIEW_NAME_RENAMES) {
    const replacement = `i_${hashName(name)}`;
    result = result.replace(new RegExp(`\\b${escapeRegExp(name)}\\b`, 'g'), replacement);
  }
  result = scrubDrawGridDiagnosticNames(result);
  return result;
}

function scrubDrawGridDiagnosticNames(code) {
  const replacement = `i_${hashName('DrawGrid')}`;
  let result = code.replace(/\[DrawGrid\]/g, `[${replacement}]`);
  result = result.replace(/DrawGrid\./g, `${replacement}.`);
  result = result.replace(/(["'])DrawGrid\1/g, (match, quote, offset, fullText) => {
    const prefix = fullText.slice(Math.max(0, offset - 32), offset);
    if (prefix.includes('getChildByName(')) return match;
    return `${quote}${replacement}${quote}`;
  });
  return result;
}

function scrubVirtualModuleNames(code) {
  const names = new Map();
  const modulePattern = /chunks:\/\/\/_virtual\/([^"']+?\.ts)/g;
  for (const match of code.matchAll(modulePattern)) {
    const name = match[1];
    if (!names.has(name)) {
      names.set(name, `v_${hashName(name)}.js`);
    }
  }

  let result = code.replace(modulePattern, (match, name) => {
    return `chunks:///_virtual/${names.get(name) || name}`;
  });
  result = result.replace(/(["'])\.\/([^"']+?\.ts)\1/g, (match, quote, name) => {
    const mapped = names.get(name);
    return mapped ? `${quote}./${mapped}${quote}` : match;
  });
  return result;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hashName(input) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function removeSourceMapHints(code) {
  return code.replace(/\/\/# sourceMappingURL=.*$/gm, '');
}

async function obfuscateFile(file, options, tools, propertyNameCache) {
  const original = fs.readFileSync(file, 'utf8');
  const prepared = scrubVirtualModuleNames(scrubReadableCocosNames(scrubInternalReviewNames(removeSourceMapHints(original))));
  const terserOptions = {
    compress: {
      defaults: true,
      passes: 2,
      drop_console: options.dropConsole,
    },
    mangle: {
      toplevel: false,
      eval: false,
      reserved: RESERVED_NAMES,
      properties: options.mangleProperties ? {
        regex: new RegExp(options.manglePropertiesRegex),
        keep_quoted: 'strict',
        reserved: TERSER_PROPERTY_MANGLE_RESERVED,
      } : false,
    },
    format: {
      comments: false,
    },
    nameCache: options.mangleProperties ? propertyNameCache : undefined,
    sourceMap: false,
  };

  const minified = await tools.terser.minify(prepared, terserOptions);
  if (minified.error) throw minified.error;
  if (!minified.code || minified.code.length === 0) {
    throw new Error(`Terser produced empty code: ${slash(path.relative(root, file))}`);
  }

  const obfuscated = tools.JavaScriptObfuscator.obfuscate(minified.code, {
    compact: true,
    seed: options.seed,
    target: 'browser-no-eval',
    identifierNamesGenerator: 'hexadecimal',
    renameGlobals: false,
    selfDefending: false,
    debugProtection: false,
    disableConsoleOutput: false,
    controlFlowFlattening: options.controlFlow,
    controlFlowFlatteningThreshold: options.controlFlow ? options.controlFlowThreshold : 0,
    deadCodeInjection: options.deadCodeInjection,
    deadCodeInjectionThreshold: options.deadCodeInjection ? options.deadCodeInjectionThreshold : 0,
    stringArray: true,
    stringArrayCallsTransform: options.stringArrayCallsTransform,
    stringArrayCallsTransformThreshold: options.stringArrayCallsTransformThreshold,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayThreshold: options.stringArrayThreshold,
    stringArrayEncoding: ['base64'],
    stringArrayWrappersChainedCalls: options.stringArrayWrappersChainedCalls,
    stringArrayWrappersCount: options.stringArrayWrappersCount,
    stringArrayWrappersParametersMaxCount: options.stringArrayWrappersParametersMaxCount,
    stringArrayWrappersType: options.stringArrayWrappersType,
    splitStrings: options.splitStrings,
    splitStringsChunkLength: options.splitStringsChunkLength,
    transformObjectKeys: options.transformObjectKeys,
    numbersToExpressions: options.numbersToExpressions,
    renameProperties: options.renameProperties,
    renamePropertiesMode: options.renamePropertiesMode,
    simplify: true,
    ignoreImports: true,
    unicodeEscapeSequence: options.unicodeEscapeSequence,
    reservedNames: options.renameProperties ? [
      ...RESERVED_NAMES,
      ...PROPERTY_RENAME_RESERVED_NAMES,
    ] : RESERVED_NAMES,
  }).getObfuscatedCode();

  assertParsable(obfuscated, file);
  fs.writeFileSync(file, obfuscated, 'utf8');
  return {
    originalBytes: Buffer.byteLength(original),
    obfuscatedBytes: Buffer.byteLength(obfuscated),
  };
}

function assertParsable(code, file) {
  try {
    new Function(code);
  } catch (error) {
    throw new Error(`${slash(path.relative(root, file))}: obfuscated JS is not parseable: ${error.message}`);
  }
}

function patchGeneratedConfig(outputDir) {
  const projectConfig = path.join(outputDir, 'project.config.json');
  if (fs.existsSync(projectConfig)) {
    const json = JSON.parse(fs.readFileSync(projectConfig, 'utf8'));
    if (!json.setting || typeof json.setting !== 'object') json.setting = {};
    json.setting.uploadWithSourceMap = false;
    fs.writeFileSync(projectConfig, `${JSON.stringify(json, null, 2)}\n`, 'utf8');
  }

  const settings = path.join(outputDir, 'src', 'settings.json');
  if (fs.existsSync(settings)) {
    const json = JSON.parse(fs.readFileSync(settings, 'utf8'));
    if (json.engine && typeof json.engine === 'object') json.engine.debug = false;
    fs.writeFileSync(settings, `${JSON.stringify(json)}\n`, 'utf8');
  }
}

async function main() {
  const options = parseArgs(process.argv);
  const sourceDir = ensureInsideRoot('source', options.source);
  const outputDir = ensureInsideRoot('output', options.output);
  ensureSafeOutput(sourceDir, outputDir);

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`source package does not exist: ${slash(path.relative(root, sourceDir))}`);
  }

  const tools = {
    terser: requireTool('terser'),
    JavaScriptObfuscator: requireTool('javascript-obfuscator'),
  };

  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.cpSync(sourceDir, outputDir, { recursive: true });
  patchGeneratedConfig(outputDir);

  const allFiles = listFiles(outputDir);
  const jsFiles = allFiles
    .map(file => ({ file, relativePath: slash(path.relative(outputDir, file)) }))
    .filter(item => shouldObfuscateJs(item.relativePath, options));

  if (jsFiles.length === 0) {
    throw new Error('no package JS files selected for obfuscation');
  }

  const processed = [];
  const propertyNameCache = {};
  for (const item of jsFiles) {
    const result = await obfuscateFile(item.file, options, tools, propertyNameCache);
    processed.push({ path: item.relativePath, ...result });
    console.log(`obfuscated ${item.relativePath}: ${result.originalBytes} -> ${result.obfuscatedBytes}`);
  }

  const manifest = {
    source: slash(path.relative(root, sourceDir)),
    output: slash(path.relative(root, outputDir)),
    createdAt: new Date().toISOString(),
    options: {
      dropConsole: options.dropConsole,
      controlFlow: options.controlFlow,
      controlFlowThreshold: options.controlFlowThreshold,
      includeHelperBundle: options.includeHelperBundle,
      includeEmptyBundles: options.includeEmptyBundles,
      splitStrings: options.splitStrings,
      splitStringsChunkLength: options.splitStringsChunkLength,
      deadCodeInjection: options.deadCodeInjection,
      deadCodeInjectionThreshold: options.deadCodeInjectionThreshold,
      transformObjectKeys: options.transformObjectKeys,
      numbersToExpressions: options.numbersToExpressions,
      mangleProperties: options.mangleProperties,
      manglePropertiesRegex: options.manglePropertiesRegex,
      renameProperties: options.renameProperties,
      renamePropertiesMode: options.renamePropertiesMode,
      stringArrayCallsTransform: options.stringArrayCallsTransform,
      stringArrayCallsTransformThreshold: options.stringArrayCallsTransformThreshold,
      stringArrayThreshold: options.stringArrayThreshold,
      stringArrayWrappersChainedCalls: options.stringArrayWrappersChainedCalls,
      stringArrayWrappersCount: options.stringArrayWrappersCount,
      stringArrayWrappersParametersMaxCount: options.stringArrayWrappersParametersMaxCount,
      stringArrayWrappersType: options.stringArrayWrappersType,
      unicodeEscapeSequence: options.unicodeEscapeSequence,
      seed: options.seed,
    },
    processed,
  };
  fs.writeFileSync(path.join(outputDir, 'obfuscation-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`obfuscated package ready: ${slash(path.relative(root, outputDir))}`);
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
