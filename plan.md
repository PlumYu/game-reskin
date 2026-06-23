# mlddx Cocos Workspace Cleanup Plan

## Current Goal

整理 `mlddx-wx` 分支的 Cocos 工作目录，让后续换皮、微信小游戏构建、抖音小游戏构建和最终混淆更容易维护。

本阶段只整理源码和资源目录，不做混淆，不提交代码。

## Naming Rule

- 不使用旧项目名或旧文件名。
- 文件名要能一眼看出用途。
- 包/构建代号使用 `mlddx`。
- 用户可见主题使用《猫猫别藏了》/ 猫猫藏身处语义。
- 高风险 Cocos 绑定项先保守处理，确认构建可玩后再继续细改。

## Completed In This Pass

### Source Layout

已把 `assets` 根目录下散乱的 TypeScript 文件整理到更清晰的 Cocos 源码目录：

- `assets/GameBoard/CatHideoutBoard.ts`
- `assets/UI/Hud/CatGlobalHud.ts`
- `assets/UI/Panels/CatHomeMenuPanel.ts`
- `assets/UI/Panels/CatLevelVictoryPanel.ts`
- `assets/UI/Panels/CatLevelFailedPanel.ts`
- `assets/UI/Panels/CatMessagePopupPanel.ts`
- `assets/UI/Panels/CatSurvivalSummaryPanel.ts`
- `assets/UI/Panels/CatDailyChallengeSummaryPanel.ts`
- `assets/UI/Panels/CatSettingsPanel.ts`
- `assets/UI/Panels/CatStaminaShopPanel.ts`
- `assets/UI/Panels/CatHowToPlayPanel.ts`
- `assets/UI/Panels/CatSkinCollectionPanel.ts`
- `assets/UI/Panels/CatLeaderboardPanel.ts`
- `assets/UI/Panels/CatPrivacyConsentPanel.ts`
- `assets/UI/Panels/CatPlayTimeNoticePanel.ts`
- `assets/UI/Panels/CatWinCelebrationEffects.ts`

所有被移动的 `.ts` 文件都带着原 `.meta` 一起移动，尽量保留 Cocos 组件绑定。

### Source Art Archive

已把旧的 `assets/image-2` 从 Cocos 运行时资源目录移出，并归档到：

- `reskin-preview/mlddx/source-art`

归档后的源图使用用途清晰的新名字，例如：

- `cat_menu_room_backdrop_source.png`
- `cat_puzzle_room_backdrop_source.png`
- `cat_hideout_title_logo_source.png`
- `cat_mascot_pose_sheet_source.png`
- `cat_hideout_prop_icon_sheet_source.png`
- `cat_grid_tile_and_hint_card_sheet_source.png`
- `cat_hud_control_sprite_sheet_source.png`

`assets/image-2` 已删除，避免 Cocos 把非运行时源图继续导入到工程资产里。

### Audio Cleanup

运行时音频已改成更清楚的猫猫主题名字：

- `audio/cat_hideout_acoustic_loop`
- `audio/cat_found_reward`
- `audio/cat_found_chime`
- `audio/empty_hideout_tap`

旧的未引用音乐草稿已移到：

- `reskin-preview/mlddx/source-audio`

### Old Marker Cleanup

已清理一批明显旧项目/旧主题标记：

- `package.json` 项目名：`moyudaren` -> `mlddx-cat-hideout`
- `office/workplace` 相关源码命名
- 旧 `reveal_target` 音频名
- 旧 `target_*` 音频设置 key
- 旧隐私同意 key：`find_the_target_privacy_agreed_v1` -> `cat_hideout_privacy_agreed_v1`

### Documentation And Tools

已新增说明文件：

- `reskin-preview/mlddx/WORKSPACE_LAYOUT.md`
- `reskin-preview/mlddx/source-art/README.md`
- `reskin-preview/mlddx/source-audio/README.md`

已新增验证脚本：

- `tools/mlddx/check_relative_imports.js`

### Platform Profile Cleanup

已完成：

- 修复 `assets/scene.scene` 中 3 个旧 `dikuang` spriteFrame 悬空引用，改接到 `cat_hint_panel_background`。
- 微信 profile 已统一为 `wechatgame-mlddx` / `mlddx` / `wx04d1fcb24982230f`。
- `temp/fix_mlddx_remote_upload.js` 会在最终微信包中关闭 `uploadWithSourceMap`，并校验当前猫猫 BGM 路径 `audio/cat_hideout_acoustic_loop`。
- `reskin-preview/mlddx/WORKSPACE_LAYOUT.md` 已记录微信和抖音 profile 边界。

## Verified

- Cocos Creator 构建后用户确认能玩，说明脚本移动和 `.meta` 迁移没有破坏组件绑定。
- `node tools\mlddx\check_cocos_scene_resource_refs.js` 通过，场景悬空资源引用为 0。
- `node tools\mlddx\check_relative_imports.js` 通过，305 条相对 import 都能解析。
- `package.json`、`profiles/v2/packages/builder.json`、`profiles/v2/packages/wechatgame.json` JSON 解析通过。
- 运行时源码旧 marker 扫描通过。
- `git diff --check` 通过，仅有已有 CRLF 提示。

## Not Done Yet

- 未混淆。
- 未提交 commit。
- 未自动 stage。
- 未处理最终微信包 remote split。
- 抖音小游戏 profile 仍未填真实 appid。
- 未大规模修改 `@ccclass(...)` 类名，避免一次性影响 Cocos 绑定。

## Resource Cleanup Workstreams

资源整理不只看文件夹，也要同时看文件命名、`.meta`、代码加载路径、bundle 归属和平台包体积。

当前拆成四条并行检查线：

### 1. Image Runtime Resources

范围：

- `assets/RemoteBundle/images`
- `assets/BootstrapBundle/images`
- `assets/images`
- `assets/RemoteBundle/guide`
- `assets/BootstrapBundle/guide`

需要整理：

- 区分启动必需图、远程大图、普通场景图、归档源图。
- 找出 RemoteBundle 和 BootstrapBundle 的重复图。
- 找出 `assets/images` 中还需要保留的根目录图片。
- 给图片文件改成用途明确的新名字，例如 home background、game background、title logo、hint button、hud frame。
- 更新 `AssetService` 和直接调用方，避免改名后资源加载失败。

已完成：

- 非运行时源图已从 `assets/image-2` 移到 `reskin-preview/mlddx/source-art`。

未完成：

- Runtime 图片文件名还没有系统改。
- `RemoteBundle/images`、`BootstrapBundle/images`、`assets/images` 的重复关系还没完全清理。

当前已知目录问题：

- `RemoteBundle/images/背景图.png` 和 `BootstrapBundle/images/背景图.png` 名字太泛，建议改为 `cat_game_room_background.png`。
- `RemoteBundle/images/menu_main_bg.png` 建议改为 `cat_home_room_background.png`。
- `RemoteBundle/images/menu_title_logo.png` 建议改为 `cat_hideout_title_logo.png`。
- `RemoteBundle/images/提示-猫猫.png` 建议改为 `cat_hint_find_button.png`。
- `RemoteBundle/images/提示-排除.png` 建议改为 `cat_hint_exclude_button.png`。
- `assets/images/tips1.png` / `tips2.png` 与提示图语义重复，建议统一为 find/exclude hint 命名。
- `assets/images/爱心.png` 建议改为 `cat_life_heart_full.png`。
- `assets/images/02_lives_panel_no_hearts.png` 建议改为 `cat_life_panel_empty.png`。

### 2. Character, Animation, And Atlas Resources

范围：

- `assets/RemoteBundle/characters`
- `assets/BootstrapBundle/characters`
- `assets/RemoteBundle/balloon_atlas`
- `assets/BootstrapBundle/balloon_atlas`
- `effects`
- 场景/脚本中绑定的角色和动画帧

需要整理：

- 把猫猫角色、猫猫姿态、格子藏身处、提示动画、胜利动效分清楚。
- `balloon_atlas` 当前实际是藏身处/格子图，名字不对，但直接改目录风险高。
- 先列出调用方，再决定是否改为类似 `cat_hideout_tiles` 的新路径。
- 如果改目录名，必须同步 `.meta`、AssetService、bundle import 数据和所有加载路径。

已完成：

- 没有大规模移动运行时动画/atlas，只做了源图归档。

未完成：

- `balloon_atlas` 路径名还没改。
- 角色/动画帧资源还没完整分类命名。

当前已知目录问题：

- `RemoteBundle/characters/menu_idle_static.png` 建议改为 `cat_mascot_menu_idle_static.png`。
- `RemoteBundle/characters/menu_idle` 目录建议改为 `cat_mascot_menu_idle_frames`。
- `RemoteBundle/balloon_atlas` 实际是藏身处格子图，建议目标名为 `cat_hideout_tile_atlas`。
- `balloon_01_purple.png` 等文件应改为 `cat_hideout_tile_purple_01.png` 这类用途型名字。
- 因为 `balloon_atlas` 是运行时路径 API，改名前必须先改 `AssetService`、所有 `loadSpriteFrameDir('balloon_atlas')` 调用和 bundle 资源路径。

### 3. Audio Runtime Resources

范围：

- `assets/RemoteBundle/audio`
- `assets/BootstrapBundle/audio`
- `reskin-preview/mlddx/source-audio`
- `assets/Core/SfxManager.ts`
- `assets/Core/AssetService.ts`

需要整理：

- 区分运行时音效、启动优先音效、归档草稿。
- 检查 BootstrapBundle 中的短音效副本是否和 RemoteBundle 对应。
- 继续把过泛的文件名改成清楚用途名，例如 UI click、mark cell、unmark cell、cat found、empty hideout。

已完成：

- `cat_hideout_acoustic_loop`
- `cat_found_reward`
- `cat_found_chime`
- `empty_hideout_tap`
- 未引用音乐草稿已移到 `reskin-preview/mlddx/source-audio`。

未完成：

- `mark`、`unmark`、`ui_click`、`coin_gain`、`rule_intro`、`rule_violation` 等还没有统一成猫猫主题/用途型文件名。

当前已知目录问题：

- `mark.mp3` 建议改为 `cat_mark_empty_hideout.mp3` 或 `cat_cross_mark_add.mp3`。
- `unmark.mp3` 建议改为 `cat_unmark_empty_hideout.mp3` 或 `cat_cross_mark_remove.mp3`。
- `ui_click.mp3` 建议改为 `cat_ui_button_click.mp3`。
- `coin_gain.mp3` 建议改为 `cat_coin_reward.mp3`。
- `rule_intro.mp3` 建议改为 `cat_rule_card_intro.mp3`。
- `rule_violation.mp3` 建议改为 `cat_rule_warning.mp3`。
- `level_win.mp3` 建议改为 `cat_level_clear.mp3`。
- `level_fail.mp3` 建议改为 `cat_level_failed.mp3`。

### 4. Bundle And Platform Resource Config

范围：

- `assets/Core/AssetService.ts`
- `profiles/v2/packages/builder.json`
- `profiles/v2/packages/wechatgame.json`
- `build/wechatgame-mlddx/src/settings.json`
- remote bundle repair scripts
- future Douyin mini game profile

需要整理：

- 明确哪些路径是运行时 API，不能随便改。
- 规划微信和抖音构建输出目录、包名、bundle 策略。
- 微信包要重新 remote split，避免本地包超过限制。
- 最终构建包要检查 source map、`sourcesContent`、旧名和包体积。

已完成：

- 当前资源加载边界已初步识别。

未完成：

- 微信 profile 还没系统改。
- 抖音小游戏 profile 还没建立。
- 当前构建包还没重新 remote split。

## Recommended Next Steps

1. 继续第二轮命名整理：类名、`@ccclass`、`DrawGrid`、`Balloon*` 等高风险内部名分批改。
2. 规范微信构建配置：outputName、project name、source map、remote bundle。
3. 规划抖音小游戏构建配置：平台输出目录和包名不要复用旧项目。
4. 重新构建并扫描 build 包：旧名、source map、`sourcesContent`、包体积。
5. 最后只对构建产物做混淆，不污染源码。

## Resource Agent Audit Summary

这一轮已开 4 个只读 agent 并行审计资源整理范围：图片、角色/动画/atlas、音频、bundle/平台配置。它们没有改文件，只输出风险和执行建议。

### Image Resource Findings

当前问题：

- `assets/images` 仍是旧命名集中区：`tips1`、`tips2`、`dikuang`、`yingyong`、`point`、`clear`、`爱心`、`02_lives_panel_no_hearts`。
- `assets/RemoteBundle/images/背景图.png` 和 `assets/BootstrapBundle/images/背景图.png` 名字太泛，容易和 `menu_main_bg.png` 混淆。
- `assets/RemoteBundle/images/提示-猫猫.png`、`提示-排除.png` 不够工程化。
- `assets/scene.scene` 里有 Sprite UUID 悬空风险，节点包括 `dikuang`、`SpriteSplash`、`target`。整理场景绑定图片前必须先确认。
- `RemoteBundle/images` 与 `BootstrapBundle/images` 有多组重复启动图，不能直接删，要先确认 bootstrap 策略。

建议命名：

- `背景图.png` -> `cat_game_room_background.png`
- `menu_main_bg.png` -> `cat_home_room_background.png`
- `menu_title_logo.png` -> `cat_hideout_title_logo.png`
- `提示-猫猫.png` -> `cat_hint_find_button.png`
- `提示-排除.png` -> `cat_hint_exclude_button.png`
- `tips1.png` -> `cat_hint_find_button.png`
- `tips2.png` -> `cat_hint_exclude_button.png`
- `爱心.png` -> `cat_life_heart_full.png`
- `02_lives_panel_no_hearts.png` -> `cat_life_panel_empty.png`
- `dikuang.png` -> `cat_hint_panel_background.png`
- `yingyong.png` -> `cat_hint_apply_button.png`
- `clear.png` -> `cat_clear_marks_button.png`
- `point.png` -> `cat_coordinate_toggle_button.png`
- `second_hint_unlock.png` -> `cat_exclude_hint_unlock_card.png`
- `fourth_hint_unlock.png` -> `cat_find_hint_unlock_card.png`

### Character, Animation, And Atlas Findings

当前问题：

- `characters/menu_idle_static.png` 名字看不出是猫猫首帧/占位帧。
- `characters/menu_idle` 是运行时必需动画，但帧名仍是 `menu_idle_001` 这类旧导出名。
- `balloon_atlas` 实际是棋盘藏身处格子图，目录名和当前猫猫主题不符。
- `RemoteBundle/balloon_atlas` 与 `BootstrapBundle/balloon_atlas` 图片内容重复，但 `.meta` UUID 不同，不能互相覆盖。
- `effects/celebration-coin.png` 命名泛且风格不统一。
- 代码存在 `characters/target/found_colors`、`characters/target/idle_colors` 路径，但实际目录不存在，属于未接线候选。

建议命名：

- `characters/menu_idle_static.png` -> `characters/cat/menu_idle_first_frame.png`
- `characters/menu_idle` -> `characters/cat/menu_idle`
- `menu_idle_001.png` -> `cat_menu_idle_001.png`
- `balloon_atlas` -> `cat_hideout_tile_atlas`
- `balloon_01_purple.png` -> `cat_hideout_tile_purple_01.png`
- `balloon_08_grayblue.png` -> `cat_hideout_tile_gray_blue_08.png`
- `balloon_10_steelblue.png` -> `cat_hideout_tile_steel_blue_10.png`
- `balloon_12_brightyellow.png` -> `cat_hideout_tile_bright_yellow_12.png`
- `celebration-coin.png` -> `cat_coin_reward_particle.png`

注意：`characters/menu_idle` 的重复帧可能是在表达动画停顿节奏，不要直接删。

### Audio Resource Findings

当前问题：

- `RemoteBundle/audio` 与 `BootstrapBundle/audio` 中同名 `mark`、`unmark`、`ui_click`、`empty_hideout_tap` 内容不同；同一逻辑路径 fallback 时可能播放不同声音。
- `AssetService` 把 `audio/rule_violation` 设为 bootstrap 优先，但 `BootstrapBundle/audio/rule_violation.mp3` 不存在。
- `cat_found_chime.wav` 当前未被代码直接引用，应该接入代码或移到 `source-audio`。
- `README.md` 仍保留旧音频说明，后续需要同步。

建议命名：

- `mark.mp3` -> `cat_grid_mark_place.mp3`
- `unmark.mp3` -> `cat_grid_mark_remove.mp3`
- `ui_click.mp3` -> `cat_ui_button_tap.mp3`
- `coin_gain.mp3` -> `cat_reward_coin_gain.mp3`
- `level_win.mp3` -> `cat_result_level_clear.mp3`
- `level_fail.mp3` -> `cat_result_level_failed.mp3`
- `rule_intro.mp3` -> `cat_rules_panel_intro.mp3`
- `rule_violation.mp3` -> `cat_rule_warning.mp3`
- `cat_found_reward.wav` -> `cat_found_reward_chime.wav`
- unused `cat_found_chime.wav` -> `source-audio/unused_cat_found_chime_alt.wav`

### Bundle And Platform Findings

关键结论：

- `remote`、`bootstrap`、`resources`、`main` 是运行时 bundleName，第一阶段不要改。
- `assets/RemoteBundle` 和 `assets/BootstrapBundle` 是 Cocos 工程目录名，和运行时 bundleName 不是一回事；目录名也先不要改。
- `audio/`、`configs/`、`images/`、`characters/`、`guide/`、`effects/`、`balloon_atlas` 是 `AssetService` 路由前缀，改名前必须冻结路径映射。
- 当前微信构建没有真正 remote split：`settings.json` 里 `server` 为空，`remoteBundles` 为空。
- `fix_mlddx_remote_upload.js` 仍有旧项目耦合和旧音频验证项，后续要改成 mlddx 专用。
- 抖音 profile 仍需要独立 appid、输出目录、远程资源策略，不能复用微信包修复脚本。

### Resource Execution Order

1. 先检查/修复 `assets/scene.scene` 悬空 Sprite UUID。
2. 冻结运行时 API 清单：bundleName、AssetService 路径、appid、CDN prefix。
3. 整理图片运行时路径：背景图、提示图、HUD、场景绑定的 `assets/images`。
4. 整理角色/动画/atlas：`characters/menu_idle*`、`balloon_atlas`、`effects/celebration-coin`。
5. 整理音频剩余泛名，并处理 bootstrap/remote 同名但内容不同的问题。
6. 收敛 bootstrap/remote 分包策略到源码/profile，减少构建后 patch。
7. 分别构建微信/抖音，检查 missing asset、包体积、remote bundle、source map 和旧名残留。

## Next Session Direct Task: Resource Classification

下个会话如果继续资源归类，直接从这里开始。目标是整理图片、角色/动画/atlas、音频这些运行时资源；不做混淆、不提交、不改玩法、不先碰高风险 Cocos 绑定目录。

### Preconditions

- 当前分支应为 `mlddx-wx`。
- 先读 `plan.md`、`task_plan.md`、`findings.md`、`progress.md`。
- 先跑 `node tools\mlddx\check_cocos_scene_resource_refs.js`，确认场景悬空引用仍为 0。
- 先跑 `node tools\mlddx\check_relative_imports.js`，确认源码移动后的 import 仍为 305 条通过。
- 改资源前必须先查调用方：`AssetService`、`SfxManager`、`UIConfig/UIManager`、`DrawGridModules`、`assets/scene.scene`。

### Phase A: Freeze Runtime API Map

- 列出并记录 `AssetService.isRemoteBundlePath()` 的运行时前缀：`audio/`、`configs/`、`images/`、`characters/`、`guide/`、`effects/`、`balloon_atlas`。
- 列出并记录 `BOOTSTRAP_ASSET_PATHS` 和 `BOOTSTRAP_DIR_PATHS`，区分启动优先资源与 remote-only 资源。
- 列出 `SfxManager.clipPaths` 的真实音频 key -> path 映射。
- 用 `rg` 找出 `loadSpriteFrame`、`loadSpriteFrameDir`、`loadAudio`、`loadJson` 的直接调用方。
- 产出一张“旧路径 -> 当前用途 -> 调用方 -> 是否可改名”的小表，先写进 `findings.md` 或 `plan.md`。

### Phase B: Image Runtime Resources

- 范围：`assets/images`、`assets/RemoteBundle/images`、`assets/BootstrapBundle/images`、`assets/RemoteBundle/guide`、`assets/BootstrapBundle/guide`。
- 先按用途分类：home background、game background、title logo、hint find/exclude、HUD frame/icon、life/remaining counter、scene-bound UI background。
- 对 root `assets/images` 要特别小心：这里有场景直接绑定资源，不能只看代码加载路径。
- 先用 hash 对比 RemoteBundle 与 BootstrapBundle 同名/同用途图片，确认哪些只是启动副本，哪些内容不同。
- 优先整理低风险泛名：`dikuang`、`yingyong`、`clear`、`point`、`tips1/tips2`、`爱心`、`02_lives_panel_no_hearts`。
- 对 `背景图.png`、`menu_main_bg.png`、`menu_title_logo.png`、`提示-猫猫.png`、`提示-排除.png` 先做调用方表，再决定是否实际改文件名。
- 如果改名，必须移动 PNG 和 `.meta` 一起移动，并同步所有代码路径、场景 UUID 或 bundle 引用。
- 验证：场景引用检查通过、图片路径 `rg` 无旧路径遗漏、共享资源 hash 符合预期。

### Phase C: Character, Animation, And Atlas Resources

- 范围：`assets/RemoteBundle/characters`、`assets/BootstrapBundle/characters`、`assets/RemoteBundle/balloon_atlas`、`assets/BootstrapBundle/balloon_atlas`、`assets/RemoteBundle/effects`。
- `characters/menu_idle_static` 和 `characters/menu_idle` 可先做用途记录，确认是否要改为 `characters/cat/...`。
- `balloon_atlas` 是最高风险路径之一：第一轮不要直接改目录名，先记录它实际是猫猫藏身格/棋盘 tile atlas。
- 如果只改 atlas 内部文件名，也要确认 `AssetService.sortSpriteFrames()` 的数字排序仍能维持格子顺序。
- `effects/celebration-coin.png` 先查调用方和 visual 语义，再决定是否改为猫猫奖励粒子命名。
- 验证：`loadSpriteFrameDir('balloon_atlas')` 调用仍能拿到同数量、同顺序帧；Cocos 构建后棋盘格不乱序。

### Phase D: Audio Runtime Resources

- 范围：`assets/RemoteBundle/audio`、`assets/BootstrapBundle/audio`、`assets/Core/SfxManager.ts`、`assets/Core/AssetService.ts`、`reskin-preview/mlddx/source-audio`。
- 先列出每个音频文件用途：BGM、mark、unmark、catFound、emptyHideout、ruleViolation、levelWin、levelFail、coinGain、uiClick、ruleIntro。
- 检查 BootstrapBundle 与 RemoteBundle 中同一逻辑路径是否字节一致；如果 bootstrap 优先但文件不存在，要么补齐文件，要么从 bootstrap 优先列表移除。
- 处理 `cat_found_chime.wav`：若没有代码调用，移动到 `source-audio` 并改为 `unused_...`；若要保留，必须在 `SfxManager` 接入明确用途。
- 后续命名方向：`cat_grid_mark_place`、`cat_grid_mark_remove`、`cat_ui_button_tap`、`cat_reward_coin_gain`、`cat_rules_panel_intro`、`cat_rule_warning`、`cat_result_level_clear`、`cat_result_level_failed`。
- 如果改音频名，必须同步 `SfxManager.clipPaths`、`AssetService.BOOTSTRAP_ASSET_PATHS`、RemoteBundle/BootstrapBundle PNG 同理保留 `.meta`。
- 验证：`node --check` 相关脚本通过；如有 ffprobe 环境，校验所有正式音频可读；音频 `.meta` 不丢。

### Phase E: Build Strategy Follow-up

- 资源归类完成后再让用户用 Cocos Creator 重建 `build\wechatgame-mlddx`。
- 重建后再跑 `temp\fix_mlddx_remote_upload.js` 做 remote split；不要在源码归类阶段先混淆。
- 最终检查 build 包：本地包体积、`remoteBundles`、CDN URL、`uploadWithSourceMap:false`、无 `.map`、无旧名残留。

### Resource Classification Success Criteria

- `assets` 内没有非运行时源图、草稿或明显旧项目命名。
- 图片、角色/atlas、音频都有清楚用途名；高风险路径如果暂不改，必须在文档里说明原因。
- 场景 UUID 检查为 0 missing。
- 相对 import 检查通过。
- JSON profile 解析通过。
- Cocos Creator 重建后首页、棋盘、提示按钮、结算页、BGM/SFX 均可运行验收。

### 2026-06-07 Started Resource Classification

已完成：

- 运行时资源 API 已冻结记录：`AssetService` 前缀、bootstrap 优先路径、`SfxManager.clipPaths`、主要调用方。
- 提示图从旧路径 `images/提示-猫猫` / `images/提示-排除` 统一为 `images/cat_hint_find_button` / `images/cat_hint_exclude_button`。
- 低风险音频泛名已改成用途名：`cat_grid_mark_place`、`cat_grid_mark_remove`、`cat_ui_button_tap`、`cat_reward_coin_gain`、`cat_rules_panel_intro`、`cat_rule_warning`、`cat_result_level_clear`、`cat_result_level_failed`。
- BootstrapBundle 的短音效副本已和 RemoteBundle 对应文件 hash 一致。
- 未引用的 `cat_found_chime.wav` 已移到 `reskin-preview/mlddx/source-audio/unused_cat_found_chime_alt.wav`。
- 用户已在 2026-06-07 用 Cocos Creator 构建并在微信开发者工具验收：主场景、经典模式、每日挑战、生存模式和胜利结算均可运行，未发现游戏内资源加载问题。

下一步：

- Console 仍有非阻塞环境/云能力提示：`__alert is not a function` 来自微信子上下文，`cloud.callFunction -601034` 已降级到本地存档。
- 已继续处理高风险资源中的可控部分：`characters/menu_idle_static` -> `characters/cat_menu_idle_static`，`characters/menu_idle` -> `characters/cat_menu_idle`，`effects/celebration-coin` -> `effects/cat_reward_sparkle`。
- `balloon_atlas` 暂不改名：它是 Bootstrap 优先目录、Remote/Bootstrap 双副本棋盘 tile atlas，并且依赖数字帧名排序；本轮只记录用途，保持路径稳定。
- 用户已再次用 Cocos Creator 构建并在微信开发者工具确认无问题：首页角色动画、失败/生存结算小猫图标、胜利结算角色动画、胜利奖励特效和棋盘格顺序均未发现异常。
- 下一步进入重建后的 remote split：运行 `temp\fix_mlddx_remote_upload.js`，验证本地包体积、remote bundle 配置和 CDN 资源可访问。

### 2026-06-08 Remote Split Completed

已完成：

- 已用用户确认归属的 OSS bucket `game-mlddx` 执行 `temp\fix_mlddx_remote_upload.js`。
- 当前 WeChat 构建包 `build\wechatgame-mlddx` 已拆出 remote bundle 并上传到 `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/wechat/`。
- `build\wechatgame-mlddx\src\settings.json` 已设置 `server`、`remoteBundles:["remote"]` 和 remote 版本 `b6f9564f`。
- 本地包内 `assets\remote` 已移除，CDN 本地副本在 `build\cdn-bundle-mlddx`。
- `project.config.json` 已设置 `uploadWithSourceMap:false`、`downloadFileDomain:"game-mlddx.oss-cn-hangzhou.aliyuncs.com"`、appid `wx04d1fcb24982230f`、projectname `mlddx`。

验证：

- 上传脚本完成并返回 `ok`。
- 本地主包体积为 `3246KB/4096KB`。
- remote 版本为 `b6f9564f`。
- 上传脚本公网校验通过，关键 remote 资源可访问。
- `node --check temp\fix_mlddx_remote_upload.js` 通过。

后续：

- 如果重新用 Cocos Creator 构建 `build\wechatgame-mlddx`，必须重新运行 `temp\fix_mlddx_remote_upload.js`。
- 下一阶段再做构建包旧标记扫描、source map 检查、必要的 build-only 混淆/压缩；不要回头大改已验收的运行时资源路径。
