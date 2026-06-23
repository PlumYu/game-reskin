const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const DEFAULT_PACKAGE = 'build/wechatgame-mlddx-obf';

const FORBIDDEN_FILE_EXTENSIONS = ['.map', '.ts'];
const FORBIDDEN_PATTERNS = [
  /chunks:\/\/\/_virtual\/[A-Za-z0-9_$.-]+\.ts/g,
  /\bWechatPlatform\b/g,
  /\bBytedancePlatform\b/g,
  /\bBrowserPlatform\b/g,
  /\bWechatCloudBackend\b/g,
  /\bCloudConfig\b/g,
  /\bCloudSyncService\b/g,
  /\bRewardService\b/g,
  /\bGameApp\b/g,
  /\bUserData\b/g,
  /\bAssetService\b/g,
  /\bThemeProfile\b/g,
  /\bCatHideout\b/g,
  /\bCatHomeMenuPanel\b/g,
  /\bCatGlobalHud\b/g,
  /\bCatLevelVictoryPanel\b/g,
  /\bCatStaminaShopPanel\b/g,
  /\b(?:AntiAddictionPanel|DailyChallengeOverPanel|FailPanel|GuidePanel|MainPanel|PopupPanel|PowerPanel|PrivacyPanel|RankPanel|SettingPanel|SkinPanel|SurvivalOverPanel|WinPanel)\b/g,
  /\b(?:BalloonXOverlay|GuideOverlay|HintPurchaseOverlay|HintPurchasePanel|HintPurchaseToast|HintPurchaseVisualPanel|JellyEffectOverlay|SurvivalFoundTargetsPanel|SurvivalOverCelebration|SurvivalOverOverlay|TopHud|VictoryCelebration|VictoryCelebrationOverlay|SettlementMenuIdleMascotVisual|TargetVisual|VictoryTargetVisual|TimeToast)\b/g,
  /\b[A-Za-z0-9_]*(?:CatFound|DebugLevel|debugPanel|DebugJump|MainPanel|Hideout)[A-Za-z0-9_]*\b/g,
  /\b[A-Za-z0-9_]*Hideout[A-Za-z0-9_]*\b/g,
  /\b(?:GlobalCoinHud|GlobalStaminaHud|HintUnlockGuideOverlay|HintUnlockGuidePanel|SurvivalExitConfirmOverlay|SurvivalSettlementOverlay|LevelConfig)\b/g,
  /\b(?:applyLevelConfig|getAnimConfig|getEarlyMainLevelConfig|isValidLevelConfig|generateRandomLevel|DailyChallengeLevel|generateDailyChallengeLevel|getDailyChallengeLevelPath|getDailyChallengeStagePath|loadDailyChallengeLevel|enterDailyChallengeMode|startDailyChallengeMode|onDailyChallengeClick|onDailyChallengeRestart|onDailyChallengeReturnMenu|refreshDailyChallengeCard|updateDailyChallengeCountdown|checkAndUpdateDailyChallengeStreak|setDailyChallengeSplashUI|refreshMainPanelStamina)\b/g,
  /\b(?:enterSurvivalMode|startSurvivalMode|getSurvivalStaminaReward|SurvivalRewardRow|SurvivalRewardValue|survivalSettlementStaminaReward)\b/g,
  /\b(?:requestReward|grantHintUnlockReward|claimSidebarRevisitReward|hasClaimedSidebarRevisitRewardToday|baseStaminaReward|getBaseStaminaReward|staminaRewardLabel|VictoryRewardCoin|winRewardCoins|playRewardFlyAnimation|createRewardButton|createRewardHero|createRewardRow|drawRewardHeroSurface)\b/g,
  /\b(?:PlatformBase|pendingPlatformBootstrap|applyBrowserLaunchParams|checkPlatform|initPlatform|createCloudBackend|requireAvailableBackend|requireBackend|loadLocalAdConfig|traceSeq|logCacheStats|onDebugTutorialButtonClick)\b/g,
  /\b[A-Za-z0-9_]*GlobalHud[A-Za-z0-9_]*\b/g,
  /\b(?:UIConfigMap|UIID|UILayer|GameMode|GlobalHudMode|TiliManager|globalHud|mainPanel|uiManager|tiliManager|bgOverlay|getPanel|ensureUIManager|drawGlassGridOverlay)\b/g,
  /\b(?:SceneHintGuideFinger|GuideHintEntry|HintCountBadge|HintCountLabel|getLevelModeTopHudRows|shouldUseLevelTopHudRows|loadBalloonAssets|balloonAssets|addButtonFeedback|ensureSceneHintGuideFinger)\b/g,
  /\b(?:createAntiAddictionPanel|createDailyChallengeOverPanel|createFailPanel|createGuidePanel|createMainPanel|createPopupPanel|createPowerPanel|createPrivacyPanel|createRankPanel|createSettingPanel|createSkinPanel|createSurvivalOverPanel|createWinPanel)\b/g,
  /\b(?:showAntiAddictionPanel|showPrivacyPanel|openRankPanel|openHintPurchasePanel|closeHintPurchasePanel|closeHintUnlockGuidePanel|finishHintApplyPanel|refreshHintPurchasePanel|setupHintPanel|renderHintOverlay)\b/g,
  /\b(?:configureGlobalGameplayHud|ensureGlobalHud|refreshCoinHud|refreshStaminaHud|refreshTimedChallengeHud|layoutHud|scaleHud|buildHud|buildToolbar|buildGuideOverlay|clearGuideOverlay|createFullScreenOverlay|staticBoard|invalidateStaticBoard|renderStaticBoard|destroySurvivalFoundTargetsPanel|ensureSurvivalFoundTargetsPanel|updateBalloonXOverlay|updateHintBalloonPreviewXOverlay|updateJellyEffectOverlay|setupDebugJumpPanel|syncDebugJumpPanel|installWinPanelCelebration)\b/g,
  /\bUIConfig\b/g,
  /\bUIManager\b/g,
  /\bUIBuilder\b/g,
  /sourceMappingURL/g,
];

const warnings = [];
const failures = [];

function parseArgs(argv) {
  const args = { packageDir: DEFAULT_PACKAGE, allowMissingManifest: false };
  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--package') args.packageDir = argv[++index];
    else if (arg === '--allow-missing-manifest') args.allowMissingManifest = true;
    else if (arg === '--help') {
      console.log('Usage: node tools/mlddx/check_obfuscated_package.js [--package build/wechatgame-mlddx-obf] [--allow-missing-manifest]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
}

function slash(value) {
  return value.replace(/\\/g, '/');
}

function ensureInsideRoot(target) {
  const resolved = path.resolve(root, target);
  const relative = path.relative(root, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`package path must stay inside workspace: ${target}`);
  }
  return resolved;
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

function readJson(file, required = true) {
  if (!fs.existsSync(file)) {
    if (required) failures.push(`${slash(path.relative(root, file))}: missing file`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    failures.push(`${slash(path.relative(root, file))}: invalid JSON: ${error.message}`);
    return null;
  }
}

function shouldScanJs(relativePath) {
  if (!relativePath.endsWith('.js')) return false;
  if (relativePath.startsWith('cocos-js/')) return false;
  if (relativePath === 'assets/internal/index.js') return false;
  if (relativePath === 'engine-adapter.js') return false;
  if (relativePath === 'web-adapter.js') return false;
  if (relativePath === 'first-screen.js') return false;
  if (relativePath === 'application.js') return false;
  if (relativePath === 'game.js') return false;
  if (relativePath === 'src/system.bundle.js') return false;
  if (relativePath === 'src/polyfills.bundle.js') return false;
  return true;
}

function checkForbiddenFiles(files, packageDir) {
  for (const file of files) {
    const relativePath = slash(path.relative(packageDir, file));
    if (FORBIDDEN_FILE_EXTENSIONS.some(ext => relativePath.endsWith(ext))) {
      failures.push(`${relativePath}: forbidden file extension in review package`);
    }
  }
}

function checkManifest(packageDir, allowMissingManifest) {
  const manifestPath = path.join(packageDir, 'obfuscation-manifest.json');
  if (allowMissingManifest && !fs.existsSync(manifestPath)) return;
  const manifest = readJson(manifestPath);
  if (!manifest) return;
  if (!Array.isArray(manifest.processed) || manifest.processed.length === 0) {
    failures.push('obfuscation-manifest.json: no processed JS files recorded');
    return;
  }
  const processedPaths = manifest.processed.map(item => item.path).filter(Boolean);
  if (!processedPaths.includes('assets/main/index.js')) {
    failures.push('obfuscation-manifest.json: assets/main/index.js was not processed');
  }
}

function checkPackageConfig(packageDir) {
  const config = readJson(path.join(packageDir, 'project.config.json'), false);
  if (config && config.setting && config.setting.uploadWithSourceMap !== false) {
    failures.push('project.config.json: setting.uploadWithSourceMap must be false');
  }

  const settings = readJson(path.join(packageDir, 'src', 'settings.json'), false);
  if (settings && settings.engine && settings.engine.debug !== false) {
    failures.push('src/settings.json: engine.debug must be false');
  }
}

function checkJsSyntaxAndPatterns(files, packageDir) {
  let scanned = 0;
  for (const file of files) {
    const relativePath = slash(path.relative(packageDir, file));
    if (!shouldScanJs(relativePath)) continue;
    scanned += 1;
    const text = fs.readFileSync(file, 'utf8');
    try {
      new Function(text);
    } catch (error) {
      failures.push(`${relativePath}: JS parse failed: ${error.message}`);
    }

    for (const pattern of FORBIDDEN_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(text);
      if (match) {
        failures.push(`${relativePath}: readable source marker still visible: ${match[0]}`);
      }
    }
  }
  if (scanned === 0) failures.push('no JS files scanned');
  return scanned;
}

function checkPackageSize(packageDir, files) {
  const totalBytes = files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  const totalMb = totalBytes / 1024 / 1024;
  if (totalMb > 20) {
    failures.push(`package size exceeds 20 MB: ${totalMb.toFixed(2)} MB`);
  } else if (totalMb > 18) {
    warnings.push(`package size is close to 20 MB: ${totalMb.toFixed(2)} MB`);
  }
  return totalMb;
}

function main() {
  const args = parseArgs(process.argv);
  const packageDir = ensureInsideRoot(args.packageDir);
  if (!fs.existsSync(packageDir)) {
    throw new Error(`package does not exist: ${slash(path.relative(root, packageDir))}`);
  }

  const files = listFiles(packageDir);
  checkForbiddenFiles(files, packageDir);
  checkManifest(packageDir, args.allowMissingManifest);
  checkPackageConfig(packageDir);
  const scanned = checkJsSyntaxAndPatterns(files, packageDir);
  const totalMb = checkPackageSize(packageDir, files);

  for (const warning of warnings) console.warn(warning);

  if (failures.length > 0) {
    for (const failure of failures) console.error(failure);
    throw new Error(`Obfuscated package check failed: ${failures.length}`);
  }

  console.log(`obfuscated package ok: ${scanned} JS files scanned, ${totalMb.toFixed(2)} MB`);
}

main();
