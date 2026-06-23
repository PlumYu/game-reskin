const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const p4ManifestPath = path.join(root, 'build', 'wechatgame-mlddx-obf', 'obfuscation-manifest.json');

const p5PropertyNames = [
  'BG_SIZE',
  'GRID_GAP',
  'GRID_PADDING',
  'MAX_CONFIG_LEVEL',
  'WRONG_REVEAL_X_COLOR',
  'TARGET_IDLE_ACTION_DURATION',
  'TARGET_FOUND_ACTION_DURATION',
  'TARGET_IDLE_REST_DELAY',
  'TARGET_IDLE_ACTION_LOCK_PAD_MS',
  'hideoutRoundTitles',
  'hiddenChallenges',
  'ruleCardTexts',
  'countdownLabel',
  'countdownSessionId',
  'levelLoadSessionId',
  'milestoneBarNode',
  'milestoneNodes',
  'milestoneFillNode',
  'milestoneInfinityNode',
  'clickedSquares',
  'gridColors',
  'targetPositions',
  'revealedSquares',
  'balloonCellNodes',
  'balloonSpriteFrames',
  'balloonAssetCallbacks',
  'balloonPopNodes',
  'foundBalloonBackdropScales',
  'balloonCellBasePositions',
  'balloonCellBaseSizes',
  'balloonTargetBasePositions',
  'balloonTargetBaseSizes',
  'balloonFloatTime',
  'balloonFloatUpdateElapsed',
  'balloonAssetsLoading',
  'BALLOON_FLOAT_UPDATE_INTERVAL',
  'xAnimationProgress',
  'squareScales',
  'markAnimationTokens',
  'introScales',
  'squareShakeOffsets',
  'targetHaloProgress',
  'targetIdleTweensStarted',
  'targetSpawnedOnce',
  'gridIntroVersion',
  'lastTapTime',
  'lastTapIndex',
  'pendingSingleTapIndex',
  'pendingSingleTapTimeout',
  'DOUBLE_TAP_THRESHOLD',
  'GUIDE_DOUBLE_TAP_THRESHOLD',
  'SINGLE_TAP_SOUND_DELAY',
  'targetNodes',
  'targetIdleTokens',
  'targetRevealTokens',
  'targetRevealVisualScales',
  'targetRevealVisualOffsets',
  'targetFoundActionActive',
  'targetCompletionCelebrationActive',
  'targetIdleColorActionActive',
  'targetExpressionLocks',
  'targetIdleActionSteps',
  'targetIdleVersion',
  'targetMenuDanceFrames',
  'targetMenuDanceFrameIndex',
  'targetMenuDanceElapsed',
  'targetMenuDanceLoading',
  'TARGET_MENU_DANCE_FRAME_INTERVAL',
  'targetsFound',
  'totalTargets',
  'mistakeCount',
  'isGameOver',
  'resultNode',
  'remainingTargetIconFrame',
  'remainingTargetIconNode',
  'survivalFoundTargetsRoot',
  'survivalFoundTargetsLabel',
  'CELEBRATION_WIDTH',
  'CELEBRATION_HEIGHT',
  'survivalOverRoot',
  'survivalOverVersion',
  'survivalOverGraphics',
  'survivalOverParticles',
  'showCoordinates',
  'coordinateNodes',
  'toolbarContainer',
  'sceneToolButtonsBound',
  'staticGameplayBackgroundNode',
  'gameplaySettingButton',
  'gameplaySettingSprite',
  'hudLeftMargin',
  'hudTopMargin',
  'currentHiddenChallengeKey',
  'currentHiddenChallengeText',
  'levelStartTime',
  'hintUsedThisLevel',
  'lastHintBadgeTargetCount',
  'lastHintBadgeExcludeCount',
  'hideoutFeedbackLastTime',
  'hideoutThemeVersion',
  'guideStep',
  'guideIndex',
  'checkGuideIndex',
  'guideOverlayNode',
  'guideFingerNode',
  'sceneHintGuideFingerNode',
  'sceneHintGuideTargetNode',
  'sceneHintGuideSessionId',
  'sceneHintGuideShownCount',
  'sceneHintGuideTargetKind',
  'guideTipLabel',
  'guideTipTextRootNode',
  'guideTipSegmentNodes',
  'guideBacklightNodes',
  'isSwiping',
  'swipeTargetState',
  'swipeStartIndex',
  'processedInCurrentSwipe',
  'renderDirty',
  'lastMarkOperationTime',
  'lastMarkFeedbackTime',
  'activeMarkAnimations',
  'FAST_MARK_OPERATION_MS',
  'MARK_FEEDBACK_THROTTLE_MS',
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extendRegex(baseRegex, names) {
  const match = /^\^\(\?:(.*)\)\$$/s.exec(baseRegex);
  if (!match) throw new Error('Unexpected p4 property regex shape');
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
  if (!fs.existsSync(p4ManifestPath)) {
    throw new Error(`Missing p4 manifest: ${p4ManifestPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(p4ManifestPath, 'utf8'));
  const options = manifest.options || {};
  const p5Regex = extendRegex(options.manglePropertiesRegex || '', p5PropertyNames);

  const args = [
    'tools/mlddx/prepare_wechat_obfuscated_package.js',
    '--source',
    'build/wechatgame-mlddx',
    '--output',
    'build/wechatgame-mlddx-p5b-obf',
    '--control-flow',
  ];

  addOption(args, '--control-flow-threshold', options.controlFlowThreshold);
  addBoolean(args, options.splitStrings, '--split-strings');
  addOption(args, '--split-strings-chunk-length', options.splitStringsChunkLength);
  addBoolean(args, options.deadCodeInjection, '--dead-code');
  addOption(args, '--dead-code-threshold', options.deadCodeInjectionThreshold);
  addBoolean(args, options.transformObjectKeys, '--transform-object-keys');
  addBoolean(args, options.numbersToExpressions, '--numbers-to-expressions');
  addOption(args, '--mangle-properties-regex', p5Regex);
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
    throw new Error(`P5 candidate generation failed with exit code ${result.status}`);
  }
}

main();
