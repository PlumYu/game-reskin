# MLDDX Source Obfuscation Progress

## Done
- Created `tools/mlddx/source_obfuscation_map.json`.
- Created `tools/mlddx/apply_source_obfuscation.js`.
- Created `tools/mlddx/check_source_obfuscation.js`.
- Created `tools/mlddx/check_rebuilt_source_obfuscation.js`.
- Updated `tools/mlddx/prepare_wechat_obfuscated_package.js` so it fails fast when the source build still contains old module names.
- Added structural obfuscation flags to `tools/mlddx/obfuscate_wechat_package.js`: `--dead-code`, `--dead-code-threshold`, `--transform-object-keys`, and `--numbers-to-expressions`.
- Updated `tools/mlddx/prepare_wechat_obfuscated_package.js` to forward the new structural obfuscation flags.
- Renamed 15 code-created UI panel/HUD modules and their `.meta` files from `Cat*` names to `K4a*` names.
- Updated 22 TypeScript basename references/imports.
- Renamed 11 DrawGrid helper/visual modules and their `.meta` files to `K4b*` names.
- Renamed 34 Core/Game/Utils modules and their `.meta` files to `K4c*` names, using import-only replacement so class names and Cocos registration strings stay stable.
- Total source module renames so far: 60.

## Verified
- `node tools\mlddx\check_source_obfuscation.js` passed.
- `node tools\mlddx\check_relative_imports.js` passed with `relative imports ok: 319`.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with `scene uuid refs: 15`, `resolved refs: 15`, `missing refs: 0`.
- `rg` found no old first-batch module names in `assets` TypeScript/scene/json files.
- `DrawGrid` still has `@ccclass('DrawGrid')`; `UIManager` still has `@ccclass('UIManager')`.
- `assets\GameBoard\CatHideoutBoard.ts` imports `K4c*` core/game/utils modules and `K4b*` helper modules.
- `node tools\mlddx\prepare_wechat_obfuscated_package.js --help` shows the new `--skip-source-name-check` option.
- `node tools\mlddx\check_rebuilt_source_obfuscation.js` currently fails on the existing `build\wechatgame-mlddx`, which proves that build is stale and still contains 60 old source module names.
- After the 2026-06-10 Cocos rebuild, `node tools\mlddx\check_rebuilt_source_obfuscation.js` passed with `rebuilt source module names ok: 60/60`.
- `node tools\mlddx\prepare_wechat_obfuscated_package.js` passed and generated `build\wechatgame-mlddx-obf`.
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with `6 JS files scanned, 19.87 MB`.
- Final `build\wechatgame-mlddx-obf\project.config.json` has `uploadWithSourceMap: false`.
- Final `build\wechatgame-mlddx-obf\assets\main\index.js` old module-name scan found no `CatHomeMenuPanel`, `CatGlobalHud`, `DrawGridAssets`, `AssetService.ts`, or `GameApp.ts`.
- Structural candidate 1 enabled split strings, numbers-to-expressions, and tiny dead-code injection; it failed package size at `20.34 MB`.
- Structural candidate 2 disabled dead code but kept split strings and numbers-to-expressions; it failed package size at `20.25 MB` and leaked one readable marker.
- Structural candidate 3 uses `controlFlowThreshold: 0.055`, `stringArrayThreshold: 0.42`, and `stringArrayCallsTransformThreshold: 0.14`; it passed preflight as `build\wechatgame-mlddx-struct3-obf`.
- Structural candidate 4 uses `controlFlowThreshold: 0.12`; it passed at `19.96 MB` but was deleted because it leaves only about `44.3 KB` of headroom.
- Deleted failed/high-risk candidates `build\wechatgame-mlddx-struct-obf`, `build\wechatgame-mlddx-struct2-obf`, and `build\wechatgame-mlddx-struct4-obf`.
- Remaining mlddx build dirs: source `build\wechatgame-mlddx`, stable fallback `build\wechatgame-mlddx-obf`, recommended structural test package `build\wechatgame-mlddx-struct3-obf`.
- Structural candidate 5 added `transformObjectKeys` on top of struct3 and passed at `19.93 MB`, then was deleted after struct6 passed.
- Structural candidate 6 uses `controlFlowThreshold: 0.08`, `transformObjectKeys: true`, `stringArrayThreshold: 0.42`, and `stringArrayCallsTransformThreshold: 0.14`; it passed preflight as `build\wechatgame-mlddx-struct6-obf`.
- `build\wechatgame-mlddx-struct6-obf` passed `check_obfuscated_package` with `6 JS files scanned`, package size `19.95 MB`, and about `51.3 KB` headroom.
- User smoke-tested `build\wechatgame-mlddx-struct6-obf` successfully.
- Cleaned extra mlddx build variants and kept only `build\wechatgame-mlddx` plus `build\wechatgame-mlddx-struct6-obf`.
- Copied the tested `struct6` contents into the official final directory `build\wechatgame-mlddx-obf`.
- `build\wechatgame-mlddx-obf` now has the struct6 main bundle size (`assets\main\index.js` = `1116795` bytes) and passes `check_obfuscated_package`.
- `build\wechatgame-mlddx-struct6-obf` was cleared but the empty directory could not be removed because another process still holds it open, likely WeChat DevTools.

## Remaining
- Use `E:\project\mlddx-obf-work\build\wechatgame-mlddx-struct6-obf` as the current upload/test candidate.
- Package size is very close to the 20 MB total limit (`struct6` is `19.95 MB`), so avoid adding assets before upload.
- Preferred final upload/test directory is now `E:\project\mlddx-obf-work\build\wechatgame-mlddx-obf`.
- After closing WeChat DevTools, remove the empty `E:\project\mlddx-obf-work\build\wechatgame-mlddx-struct6-obf` directory if it still exists.

## 2026-06-10 Deep2 candidate
- Generated `build\wechatgame-mlddx-struct7-obf` and `build\wechatgame-mlddx-struct8-obf` as boundary tests; both passed but left only 32.2 KB and 17.1 KB headroom, so they were not recommended.
- Tested Pillow PNG lossless recompression on a large PNG; pixel diff was empty and the file shrank from 2,274,992 to 2,196,040 bytes.
- Created temporary `build\wechatgame-mlddx-deep-obf` from struct8 and losslessly recompressed PNGs; 100 scanned, 91 changed, 3,108,856 bytes saved, final size 17.018 MB.
- Generated stronger JS candidate `build\wechatgame-mlddx-deep2-obf` with control flow threshold 0.16, string array threshold 0.55, calls transform threshold 0.20, wrappers count 2/function, transform object keys, light dead code 0.012, and split strings chunk length 8.
- Losslessly recompressed PNGs in deep2; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Cleaned intermediate candidates `wechatgame-mlddx-struct7-obf`, `wechatgame-mlddx-struct8-obf`, `wechatgame-mlddx-deep-obf`, and `wechatgame-mlddx-struct6-obf`.
- Remaining build dirs: `build\wechatgame-mlddx`, `build\wechatgame-mlddx-obf`, and `build\wechatgame-mlddx-deep2-obf`.

## Deep2 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-deep2-obf` passed: 6 JS files scanned, 18.14 MB.
- Exact deep2 size: 19,024,582 bytes / 18.143 MB, with about 1.857 MB headroom under 20 MB.
- `assets\main\index.js` in deep2 is 2,331,201 bytes, up from the original 525,411 bytes before obfuscation.
- `node tools\mlddx\check_rebuilt_source_obfuscation.js --build build\wechatgame-mlddx` passed with 60/60 renamed modules.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.

## Current recommendation
- Keep `build\wechatgame-mlddx-obf` as the last user-smoke-tested stable package.
- Ask the user to test `build\wechatgame-mlddx-deep2-obf` next. If smoke test passes, copy deep2 into `build\wechatgame-mlddx-obf` as the new official final package.


## 2026-06-10 Deep2 promoted
- User smoke-tested `build\wechatgame-mlddx-deep2-obf` successfully.
- Replaced official `build\wechatgame-mlddx-obf` with the tested deep2 contents.
- Verified source and target file lists matched before cleanup: 1,169 files and 19,025,838 bytes.
- Removed `build\wechatgame-mlddx-deep2-obf` after promotion.
- Remaining mlddx build dirs: `build\wechatgame-mlddx` and `build\wechatgame-mlddx-obf`.
- Final official package check passed: `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf`.
- Final official package size: 19,025,838 bytes / 18.144 MB, about 1.856 MB under the 20 MB limit.


## 2026-06-10 Deep3 candidate
- User asked to continue obfuscation after deep2 was promoted.
- Generated `build\wechatgame-mlddx-deep3-obf` without changing official `build\wechatgame-mlddx-obf`.
- Deep3 JS settings: control flow threshold 0.22, string array threshold 0.65, calls transform threshold 0.28, wrappers count 2/function, transform object keys, dead code threshold 0.018, split strings chunk length 6, and numbers-to-expressions enabled.
- `assets\main\index.js` in deep3 is 3,379,380 bytes.
- Losslessly recompressed PNGs in deep3; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Deep3 package size is 20,072,761 bytes / 19.143 MB, about 0.857 MB under the 20 MB limit.
- Deep3 has 1,168 files; current official package has 1,169 because it includes WeChat DevTools local `project.private.config.json`. The source build does not include that file.

## Deep3 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-deep3-obf` passed: 6 JS files scanned, 19.14 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_rebuilt_source_obfuscation.js --build build\wechatgame-mlddx` passed with 60/60 renamed modules.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current recommendation: user should smoke-test `build\wechatgame-mlddx-deep3-obf`; if it passes, promote it to `build\wechatgame-mlddx-obf`.


## 2026-06-11 Survival entry double-click fix
- Fixed source-level survival entry re-entry in both original repo and no-git obfuscation copy.
- Original source files changed: `assets\UI\Panels\CatHomeMenuPanel.ts` and `assets\UI\Panels\CatSurvivalSummaryPanel.ts`.
- No-git copy files changed: `assets\UI\Panels\K4aPanel01.ts` and `assets\UI\Panels\K4aPanel05.ts`.
- Main survival entry now locks before checking/decrementing `freeSurvivalTime`; ad-unavailable and ad-cancel paths release the lock.
- Survival settlement restart now uses the same re-entry lock pattern.
- TypeScript no-emit passed in both original repo and no-git copy.
- `check_relative_imports.js` and `check_cocos_scene_resource_refs.js` passed in the no-git copy.
- Existing build packages are stale for this bugfix: `build\wechatgame-mlddx`, `build\wechatgame-mlddx-obf`, and `build\wechatgame-mlddx-deep3-obf` do not include the new source lock until Cocos rebuilds `build\wechatgame-mlddx`.


## 2026-06-11 Rebuilt deep3 after survival lock fix
- User rebuilt WeChat package `build\wechatgame-mlddx` from the no-git copy after the survival double-click source fix.
- Verified the rebuilt `assets\main\index.js` contains `survivalEntryLocked`, `restartSurvivalLocked`, and the ignored-click marker.
- `node tools\mlddx\check_rebuilt_source_obfuscation.js --build build\wechatgame-mlddx` passed with 60/60 renamed modules.
- Removed stale pre-fix `build\wechatgame-mlddx-deep3-obf`.
- Regenerated `build\wechatgame-mlddx-deep3-obf` with the previous deep3 settings. New `assets\main\index.js` is 3,401,919 bytes.
- Losslessly recompressed PNGs in the new deep3 package; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Cocos rebuild reset `build\wechatgame-mlddx\project.config.json`; set `setting.uploadWithSourceMap` back to false for guard compliance.
- Final new deep3 size: 20,095,300 bytes / 19.164 MB, about 0.836 MB under the 20 MB limit.

## Rebuilt deep3 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-deep3-obf` passed: 6 JS files scanned, 19.16 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current test target is `build\wechatgame-mlddx-deep3-obf`; current `build\wechatgame-mlddx-obf` remains the older pre-fix official package until user smoke-tests and approves promotion.


## 2026-06-11 Deep3 promoted to official
- User smoke-tested rebuilt `build\wechatgame-mlddx-deep3-obf` and approved promotion.
- Replaced official `build\wechatgame-mlddx-obf` with the rebuilt deep3 contents.
- Compared source and target file lists before cleanup; no differences were reported.
- Removed `build\wechatgame-mlddx-deep3-obf` after promotion.
- Reset `setting.uploadWithSourceMap` to false in both `build\wechatgame-mlddx\project.config.json` and `build\wechatgame-mlddx-obf\project.config.json` after final promotion.
- Final remaining mlddx build dirs: `build\wechatgame-mlddx` and `build\wechatgame-mlddx-obf`.
- Final official package size: 20,096,497 bytes / 19.166 MB, about 854.5 KB under the 20 MB limit.

## Final promoted package verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed: 6 JS files scanned, 19.17 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `build\wechatgame-mlddx-obf` is now the official upload/test package containing rebuilt deep3 and the survival double-click fix.


## 2026-06-11 Property rename candidate setup
- Kept official `build\wechatgame-mlddx-obf` unchanged.
- Added `--rename-properties-safe`, `--rename-properties-unsafe`, and `--no-rename-properties` support to `tools\mlddx\obfuscate_wechat_package.js`.
- Added forwarding support for those flags in `tools\mlddx\prepare_wechat_obfuscated_package.js`.
- Property rename uses a reserved-name list for Cocos, platform APIs, package config keys, save data fields, and known runtime callbacks.
- `node --check` passed for both updated scripts; both help screens show the new flags.


## 2026-06-11 P1 property-mangle candidate
- OB `renameProperties` was tested first and rejected for this package: it caused `Maximum call stack size exceeded` even at reduced settings.
- Switched the next-step candidate to Terser property mangle with a constrained regex and shared name cache, then kept the previous deep3 OB settings.
- Generated `build\wechatgame-mlddx-p1-obf`; official `build\wechatgame-mlddx-obf` remains unchanged.
- P1 settings: deep3 settings plus `--mangle-properties-regex '(?:Cache|Cached|Callbacks|Loading|Requested|Locked|Dirty|Signature|FrameIndex|FrameInterval|LoadDelay|Root|Sprite|Label|Button|Panel|Overlay|Timer|Assets|Rects|Cells|Targets|Highlights|Toast|Badge|Bar|Entry|Menu|Shop|Countdown)$'`.
- P1 processed `assets\main\index.js`: 525,779 bytes -> 3,304,825 bytes.
- Losslessly recompressed PNGs in P1; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Final P1 size: 19,998,561 bytes / 19.07 MB. Official current size: 20,096,497 bytes / 19.17 MB.

## P1 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p1-obf` passed: 6 JS files scanned, 19.07 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current test target is `build\wechatgame-mlddx-p1-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P1 runtime rejected
- User smoke-tested `build\wechatgame-mlddx-p1-obf` in WeChat DevTools and it failed at startup/game init.
- Runtime error: Cocos `addComponent` raised engine error 3804 from `assets/main/index.js`.
- Treat P1 as rejected; do not upload or promote it.
- Likely cause: the P1 Terser regex included generic Cocos/UI names ending in `Sprite`, `Label`, `Button`, and `Panel`, which is too broad for bundled Cocos module namespace and UI factory references.
- Next candidate should use exact internal state-property names only, not generic UI/component suffixes.


## 2026-06-11 P2 narrowed property-mangle candidate
- Generated `build\wechatgame-mlddx-p2-obf`; official `build\wechatgame-mlddx-obf` remains unchanged.
- P2 keeps deep3 settings and uses exact Terser property mangle names only: survival/restart locks, menu idle caches, static board graphics/signature flags, and home menu private node references.
- P2 does not use generic suffixes like `Sprite`, `Label`, `Button`, or `Panel`.
- P2 processed `assets\main\index.js`: 525,779 bytes -> 3,433,381 bytes.
- Losslessly recompressed PNGs in P2; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Final P2 size: 20,127,325 bytes / 19.19 MB.

## P2 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p2-obf` passed: 6 JS files scanned, 19.19 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Attempted to remove rejected `build\wechatgame-mlddx-p1-obf`, but Windows reported it was in use by another process. Delete it after WeChat DevTools closes.
- Current test target is `build\wechatgame-mlddx-p2-obf`.

## 2026-06-11 rejected P1 cleanup
- User closed WeChat DevTools, releasing the file lock.
- Removed rejected `build\wechatgame-mlddx-p1-obf`.
- Remaining MLDDX WeChat build dirs: `build\wechatgame-mlddx`, `build\wechatgame-mlddx-obf`, and `build\wechatgame-mlddx-p2-obf`.

## 2026-06-11 P2 promoted to official
- User smoke-tested `build\wechatgame-mlddx-p2-obf` in WeChat DevTools and reported no issues.
- Promoted P2 into official `build\wechatgame-mlddx-obf`; official now contains exact-name Terser property mangle on top of deep3 and the survival double-click fix.
- Official package size after promotion: 20,128,581 bytes / 19.20 MB.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- Attempted to remove `build\wechatgame-mlddx-p2-obf`, but Windows reported it was still in use by another process. The official package is already promoted; P2 candidate can be deleted after the lock is released.

## 2026-06-11 P3 expanded exact property-mangle candidate
- Removed residual `build\wechatgame-mlddx-p2-obf` after it was no longer locked.
- Generated `build\wechatgame-mlddx-p3-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P2 package.
- P3 keeps deep3 settings and expands exact/prefix-limited Terser property mangle to additional internal-only state: asset cache queues, audio/BGM state, celebration/settlement mascot state, timer callbacks, perf counters, and ad request locks.
- P3 still avoids generic Cocos/UI component names, scene fields, resource paths, storage keys, and platform callback keys.
- P3 processed `assets\main\index.js`: 525,779 bytes -> 3,358,605 bytes.
- Losslessly recompressed PNGs in P3; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Final P3 size: 20,052,935 bytes / 19.12 MB. Current official P2 size: 20,128,581 bytes / 19.20 MB.

## P3 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p3-obf` passed: 6 JS files scanned, 19.12 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current test target is `build\wechatgame-mlddx-p3-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P3 promoted to official
- User smoke-tested `build\wechatgame-mlddx-p3-obf` in WeChat DevTools and reported no issues.
- Promoted P3 into official `build\wechatgame-mlddx-obf`; official now contains P3 expanded exact/prefix-limited property mangle on top of deep3 and the survival double-click fix.
- Official package size after promotion: 20,054,191 bytes / 19.13 MB.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
- Attempted to remove `build\wechatgame-mlddx-p3-obf`, but Windows reported it was still in use by another process. The official package is already promoted; P3 candidate can be deleted after the lock is released.

## 2026-06-11 P4 panel-state property-mangle candidate
- Removed residual `build\wechatgame-mlddx-p3-obf` after it was no longer locked.
- Generated `build\wechatgame-mlddx-p4-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P3 package.
- P4 keeps deep3 settings and expands exact Terser property mangle to private state fields in rank, settings, guide, fail, victory, and survival settlement panels.
- P4 still avoids generic suffix matching, Cocos component names, scene fields, resource paths, storage keys, and platform callback keys.
- Bracket-string access check for the added P4 fields found no matches in `assets/**/*.ts`.
- P4 processed `assets\main\index.js`: 525,779 bytes -> 3,303,111 bytes.
- Losslessly recompressed PNGs in P4; 100 scanned, 91 changed, 3,108,856 bytes saved.
- Final P4 size: 19,998,307 bytes / 19.07 MB. Current official P3 size: 20,054,191 bytes / 19.13 MB.

## P4 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p4-obf` passed: 6 JS files scanned, 19.07 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current test target is `build\wechatgame-mlddx-p4-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P4 promoted to official
- User smoke-tested `build\wechatgame-mlddx-p4-obf` in WeChat DevTools and reported no issues.
- Promoted P4 into official `build\wechatgame-mlddx-obf`; official now contains P4 exact panel-state property mangle on top of deep3 and the survival double-click fix.
- Removed `project.private.config.json` from the official package after promotion; it was a WeChat DevTools local private config file.
- Official package size after cleanup: 19,998,952 bytes / 19.07 MB, 1168 files.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
  - `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Removed `build\wechatgame-mlddx-p4-obf` after promotion; remaining MLDDX WeChat build dirs are `build\wechatgame-mlddx` and `build\wechatgame-mlddx-obf`.

## 2026-06-11 P5 board-runtime property-mangle candidate
- Added `tools\mlddx\prepare_p5_obfuscated_package.js` to derive P5 from the official P4 manifest and append exact board runtime property names.
- Added `tools\mlddx\optimize_pngs_lossless.py` to losslessly recompress candidate package PNGs and verify RGBA pixel equality before replacing files.
- Generated `build\wechatgame-mlddx-p5-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P4 package.
- P5 keeps P4 structural settings unchanged: control flow threshold 0.22, string array threshold 0.65, string-array call transform threshold 0.28, dead-code threshold 0.018, transformObjectKeys on.
- P5 expands exact Terser property mangle to main board runtime state: countdown/milestone, board arrays, balloon/target animation state, survival overlay state, guide/swipe state, and related private counters.
- First package check failed only on size before PNG optimization: 21.91 MB.
- Lossless PNG optimization then scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P5 size: 19,869,609 bytes / 18.95 MB, 1168 files.

## P5 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p5-obf` passed: 6 JS files scanned, 18.95 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current test target is `build\wechatgame-mlddx-p5-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P5 runtime rejected
- User smoke-tested `build\wechatgame-mlddx-p5-obf` in WeChat DevTools and it froze during board startup.
- Runtime error: `Cannot read properties of undefined (reading 'toString')` in `syncProgressLabels`, called from `finishInitGrid`.
- Source mapping by function name points to `this.totalCoins.toString()` in `assets\DrawGridModules\K4bM03.ts`.
- Likely cause: P5 mangled accessor names `currentLevel` and `totalCoins`; the TypeScript/Cocos bundle emits accessors through property descriptor names, which should not be included in Terser property mangle.
- Treat P5 as rejected; do not upload or promote it.

## 2026-06-11 P5b runtime-field candidate
- Updated `tools\mlddx\prepare_p5_obfuscated_package.js` to output `build\wechatgame-mlddx-p5b-obf`.
- Removed `currentLevel` and `totalCoins` from the P5 property mangle list.
- Generated `build\wechatgame-mlddx-p5b-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P4 package.
- P5b keeps the rest of P5's exact board runtime property mangle.
- First package check failed only on size before PNG optimization: 21.91 MB.
- Lossless PNG optimization scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P5b size: 19,868,625 bytes / 18.95 MB, 1168 files.

## P5b verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p5b-obf` passed: 6 JS files scanned, 18.95 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Manifest check confirms P5b no longer contains `currentLevel` or `totalCoins`.
- Current test target is `build\wechatgame-mlddx-p5b-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P5b promoted to official
- User smoke-tested `build\wechatgame-mlddx-p5b-obf` in WeChat DevTools and reported no obvious issues.
- Promoted P5b into official `build\wechatgame-mlddx-obf`; official now contains P5b board-runtime exact property mangle on top of P4/deep3 and the survival double-click fix.
- Official package size after promotion: 18.95 MB.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
  - `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Keep `build\wechatgame-mlddx-p5-obf` rejected; do not use it for testing or upload.

## 2026-06-11 P6 HUD/platform property-mangle candidate
- Added `tools\mlddx\prepare_p6_obfuscated_package.js` to derive P6 from the current official P5b manifest.
- P6 adds exact property mangle only for code-created global HUD private fields and browser preview capsule constants.
- P6 explicitly keeps `currentLevel` and `totalCoins` out of the manifest regex.
- Generated `build\wechatgame-mlddx-p6-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P5b package.
- First package check failed only on size before PNG optimization: 21.94 MB.
- Lossless PNG optimization scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P6 size: 19,892,772 bytes / 18.97 MB, 1168 files.

## P6 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p6-obf` passed: 6 JS files scanned, 18.97 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Manifest check confirms P6 contains HUD/preview additions and still excludes `currentLevel` and `totalCoins`.
- Current test target is `build\wechatgame-mlddx-p6-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P6 copy-state fix candidate
- User smoke-tested `build\wechatgame-mlddx-p6-obf` and reported no major issues, except the settlement 5x reward button copy did not stay in the expected ad wording state.
- Updated source `assets\UI\Panels\K4aPanel02.ts` so reward-ad failure restores the button text to `看广告` instead of `五倍领取`.
- Updated `setBonusButtonText` to update the button's main label and all bonus stroke labels through one direct-child label scan.
- Patched the current source build `build\wechatgame-mlddx\assets\main\index.js` with the same copy-state fix, so a full Cocos rebuild is not required for this candidate.
- Updated `tools\mlddx\prepare_p6_obfuscated_package.js` to output `build\wechatgame-mlddx-p6b-obf`.
- Generated `build\wechatgame-mlddx-p6b-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P5b package.
- First package check failed only on size before PNG optimization: 21.91 MB.
- Lossless PNG optimization scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P6b size: 19,863,002 bytes / 18.94 MB, 1168 files.

## P6b verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p6b-obf` passed: 6 JS files scanned, 18.94 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Manifest check confirms P6b still excludes `currentLevel` and `totalCoins`.
- Current test target is `build\wechatgame-mlddx-p6b-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P6b promoted to official
- User tested the P6b 5x reward button fix and reported it was ok. Earlier P6 smoke test covered the rest of the gameplay surface with no major issues.
- Promoted P6b into official `build\wechatgame-mlddx-obf`; official now contains P6b HUD/platform exact property mangle on top of P5b/P4/deep3 and the survival double-click fix.
- Official package size after promotion: 18.94 MB.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
  - `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Official P6b is the new stable baseline for P7.

## 2026-06-11 P7 platform/bootstrap property-mangle candidate
- Added `tools\mlddx\prepare_p7_obfuscated_package.js` to derive P7 from the current official P6b manifest.
- P7 adds exact property mangle only for platform/bootstrap private fields: ad instance caches, share callback state, Bytedance launch options, WeChat reward close handler, privacy storage key, and pending platform bootstrap callback.
- P7 deliberately excludes external/platform object names such as `appId`, `token`, and `openID`, and still excludes `currentLevel` and `totalCoins`.
- Generated `build\wechatgame-mlddx-p7-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P6b package.
- First package check failed only on size before PNG optimization: 21.87 MB.
- Lossless PNG optimization scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P7 size: 19,824,079 bytes / 18.91 MB, 1168 files.

## P7 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p7-obf` passed: 6 JS files scanned, 18.91 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Manifest check confirms P7 contains the platform/bootstrap additions and still excludes `currentLevel`, `totalCoins`, `appId`, `token`, and `openID`.
- Current test target is `build\wechatgame-mlddx-p7-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P7 promoted to official
- User smoke-tested `build\wechatgame-mlddx-p7-obf` in WeChat DevTools, tried the main flows, and reported no errors.
- Promoted P7 into official `build\wechatgame-mlddx-obf`; official now contains P7 platform/bootstrap exact property mangle on top of P6b/P5b/P4/deep3 and the survival double-click fix.
- Official package size after promotion: 18.91 MB.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
  - `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Official P7 is the new stable baseline for any later obfuscation.

## 2026-06-11 P8 service/debug property-mangle candidate
- Added `tools\mlddx\prepare_p8_obfuscated_package.js` to derive P8 from the current official P7 manifest.
- P8 adds exact property mangle only for internal service/debug fields in cloud sync, idle interstitial timing, SFX runtime state, and perf debug counters.
- P8 deliberately still excludes TypeScript/Cocos accessor names (`currentLevel`, `totalCoins`) and external platform fields (`appId`, `token`, `openID`).
- Bracket-string access check for the P8 fields found no matches in `assets/**/*.ts`.
- Generated `build\wechatgame-mlddx-p8-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P7 package.
- First package check failed only on size before PNG optimization: 21.84 MB.
- Lossless PNG optimization scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P8 size: 19,791,616 bytes / 18.87 MB, 1168 files.

## P8 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p8-obf` passed: 6 JS files scanned, 18.87 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Manifest check confirms P8 contains `saveTimer`, `audioSource`, and `bootAt`, and still excludes `currentLevel`, `totalCoins`, `appId`, `token`, and `openID`.
- Current test target is `build\wechatgame-mlddx-p8-obf`; do not promote until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P8 promoted to official
- User smoke-tested `build\wechatgame-mlddx-p8-obf` in WeChat DevTools and reported no issues.
- Promoted P8 into official `build\wechatgame-mlddx-obf`; official now contains P8 service/debug exact property mangle on top of P7/P6b/P5b/P4/deep3 and the survival double-click fix.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
- Official P8 is the new stable baseline for P9.

## 2026-06-11 P9 internal-method property-mangle candidate
- Added `tools\mlddx\prepare_p9_obfuscated_package.js` to derive P9 from the current official P8 manifest.
- P9 adds exact property mangle only for private/internal service methods in cloud sync, idle interstitial, SFX manager, and PerfDebug.
- P9 keeps structural obfuscation settings unchanged from P8; it does not raise control-flow, string-array, dead-code, or wrapper thresholds.
- P9 deliberately excludes Cocos lifecycle names, scene click handlers, TypeScript/Cocos accessor names, and external/platform object fields.
- Bracket-string access check for the P9 method names found no matches in `assets/**/*.ts`.
- Generated `build\wechatgame-mlddx-p9-obf`; official `build\wechatgame-mlddx-obf` remains the user-tested P8 package.
- First package check failed only on size before PNG optimization: 21.85 MB.
- Lossless PNG optimization scanned 100 PNG files, changed 91, and saved 3,108,856 bytes.
- Final P9 size: 19,806,852 bytes / 18.89 MB, 1168 files.

## P9 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-p9-obf` passed: 6 JS files scanned, 18.89 MB.
- `node tools\mlddx\check_package_guards.js` passed.
- `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
- `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
- `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved scene UUID refs.
- `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Manifest check confirms P9 contains `submitCoreRanks`, `playBgmInternal`, and `reportFpsProbe`, and still excludes `currentLevel`, `totalCoins`, `appId`, `token`, `openID`, and scene click handler names.
- Current test target is `build\wechatgame-mlddx-p9-obf`; do not promote or upload until user smoke-tests it in WeChat DevTools.

## 2026-06-11 P9 promoted to official
- User smoke-tested `build\wechatgame-mlddx-p9-obf` in WeChat DevTools and reported it can play normally.
- Promoted P9 into official `build\wechatgame-mlddx-obf`; official now contains P9 internal-method exact property mangle on top of P8/P7/P6b/P5b/P4/deep3 and the survival double-click fix.
- Official package size after promotion: 18.89 MB.
- Verified official package after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf` passed with 6 JS files scanned.
  - `node tools\mlddx\check_package_guards.js` passed.
  - `node tools\mlddx\check_assetservice_paths.js` passed with 14 fixed paths.
  - `node tools\mlddx\check_relative_imports.js` passed with 319 imports.
  - `node tools\mlddx\check_cocos_scene_resource_refs.js` passed with 15/15 resolved refs.
  - `npx -p typescript@5.4.5 tsc --noEmit --pretty false` passed.
- Current final upload target is `build\wechatgame-mlddx-obf`.

## 2026-06-11 final upload cleanup
- Removed non-runtime files from final upload package `build\wechatgame-mlddx-obf`: `project.private.config.json` and `obfuscation-manifest.json`.
- Updated `tools\mlddx\check_obfuscated_package.js` with `--allow-missing-manifest` for final upload package checks after manifest cleanup.
- Final upload package check passed with `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf --allow-missing-manifest`.
- `node tools\mlddx\check_package_guards.js` passed.
- Final upload package size after cleanup: 19,800,919 bytes / 18.88 MB, 1167 files.

## 2026-06-11 final residual audit
- Added `tools\mlddx\audit_upload_package.js` to inspect the final upload directory for non-runtime files, suspicious filenames, local paths, Codex/workdir strings, source map markers, non-built-in virtual TS source names, and readable business source markers.
- Final audit passed for `build\wechatgame-mlddx-obf`.
- Final file inventory: 1167 files: 15 JS, 1036 JSON, 100 PNG, 14 MP3, 1 WAV, 1 BIN.
- Audit confirmed no forbidden extensions, no suspicious filenames, no sensitive text hits, no readable business source marker hits, no `project.private.config.json`, no `obfuscation-manifest.json`, `uploadWithSourceMap: false`, and `engine.debug: false`.
- Re-ran final upload checks after audit: obfuscated package check with `--allow-missing-manifest`, package guards, asset paths, relative imports, and Cocos scene refs all passed.


## 2026-06-11 OSS remote-resource package
- Updated final upload package `build\wechatgame-mlddx-obf`: `settings.assets.server` is `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx`, `remoteBundles` is `remote`, and `subpackages` is `main,bootstrap`.
- Updated `game.json` with WeChat subpackages rooted at `assets/main` and `assets/bootstrap`.
- Copied `assets\remote` to `oss-upload\mlddx\assets\remote` and removed local `build\wechatgame-mlddx-obf\assets\remote`.
- Verified main package estimate: 1.678 MB; `main` subpackage: 3.141 MB; `bootstrap` subpackage: 3.642 MB; local upload package: 8.46 MB; OSS upload assets: 10.43 MB.
- `check_obfuscated_package --allow-missing-manifest`, `audit_upload_package`, `check_package_guards`, `check_assetservice_paths`, and `check_cocos_scene_resource_refs` passed.
- Remaining: upload `oss-upload\mlddx` contents to OSS prefix `/mlddx/`, add the OSS HTTPS domain to WeChat downloadFile legal domains, then smoke-test in WeChat DevTools before uploading.

## 2026-06-11 OSS upload completed
- Initial upload with endpoint only failed due to OSS v4 signing region mismatch; retrying with `--region cn-hangzhou` succeeded.
- Uploaded the staged remote resources to OSS under the Cocos runtime path `mlddx/remote/remote/`.
- Verified anonymous HTTPS GET for `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/remote/remote/config.json`: status 200, length 66228 bytes, content type application/json.
- Re-ran `check_obfuscated_package --allow-missing-manifest` and `audit_upload_package`; both passed for `build\wechatgame-mlddx-obf`.
- Remaining: ensure `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com` is in WeChat downloadFile legal domains, then test the package in WeChat DevTools.

## 2026-06-11 Subpackage startup error fixed
- Fixed the DevTools startup error by moving local `assets\main` to `subpackages\main` and `assets\bootstrap` to `subpackages\bootstrap`.
- Added subpackage entry files `subpackages\main\game.js` and `subpackages\bootstrap\game.js`, each requiring `./index.js`.
- Updated `game.json` subpackage roots to `subpackages/main` and `subpackages/bootstrap`.
- Removed `project.private.config.json` after DevTools recreated it.
- Verification passed: `check_obfuscated_package --allow-missing-manifest`, `audit_upload_package`, and `check_cocos_scene_resource_refs`.
- Current package sizes: main package 1.678 MB, `main` subpackage 3.141 MB, `bootstrap` subpackage 3.642 MB, total local package 8.461 MB.

## 2026-06-11 Remote bundle local entry fixed
- User reported the package now reached the Cocos splash screen but stayed there.
- Found that the local package was missing `src\bundle-scripts\remote\index.js`; Cocos WeChat still loads this local script before downloading the remote bundle config/assets from OSS.
- Restored `src\bundle-scripts\remote\index.js` from the staged remote bundle script.
- Verification passed: `check_obfuscated_package --allow-missing-manifest`, `audit_upload_package`, `check_package_guards`, `check_assetservice_paths`, and `check_cocos_scene_resource_refs`.
- Current package sizes after the fix: main package 1,760,390 bytes, `main` subpackage 3,293,827 bytes, `bootstrap` subpackage 3,818,540 bytes, total local package 8,872,757 bytes.
- Current test target remains `build\wechatgame-mlddx-obf`.

## 2026-06-11 DevTools OSS URL check probe
- User still saw the game stuck on the Cocos splash screen after the remote local entry was restored.
- Found `project.config.json` still had `setting.urlCheck: true`; this can block `wx.downloadFile` for the OSS remote bundle if the OSS host is not configured as a WeChat downloadFile legal domain.
- Changed the local test package setting to `urlCheck: false` to verify whether the splash hang is caused by domain validation.
- Verification after the change passed: `audit_upload_package`, `check_obfuscated_package --allow-missing-manifest`, and `check_package_guards`.
- Current package sizes: main package 1,760,391 bytes, `main` subpackage 3,293,827 bytes, `bootstrap` subpackage 3,818,540 bytes, total local package 8,872,758 bytes.
- If this test works, add `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com` to the WeChat backend downloadFile legal domains before real-device/release upload validation.

## 2026-06-11 Boot trace probe added
- User still saw the Cocos splash hang after `urlCheck` was disabled, so the URL-check hypothesis is not sufficient.
- Added temporary `[MLDDX boot]` diagnostics to `game.js` for first-screen progress, `System.import('cc')`, `engine-adapter`, `application.start`, `wx.loadSubpackage`, and `wx.downloadFile`.
- Added temporary `[MLDDX boot]` diagnostics to `application.js` around `cc.game.init` and `cc.game.run`.
- Verification passed: `node --check` for `game.js` and `application.js`, `audit_upload_package`, and `check_obfuscated_package --allow-missing-manifest`.
- Current probe package sizes: main package 1,765,100 bytes, `main` subpackage 3,293,827 bytes, `bootstrap` subpackage 3,818,540 bytes, total local package 8,877,467 bytes.
- Remaining: user should run this probe package in WeChat DevTools and provide the `[MLDDX boot]` console lines so the exact stuck stage can be fixed, then remove the temporary trace before final upload.

## 2026-06-11 Subpackage entry probe added
- User-provided boot trace shows startup reaches `cc.game.init` and then stops at `loadSubpackage start main`; no OSS download has started yet.
- Added temporary `[MLDDX boot]` logs and try/catch around `subpackages\main\game.js` and `subpackages\bootstrap\game.js` so the next run can distinguish whether WeChat executes the subpackage entry and whether `require('./index.js')` completes.
- Changed the probe wrapper to log every `loadSubpackage` and `downloadFile` progress event instead of only 0/100.
- Verification passed: `node --check` for root `game.js`, `subpackages\main\game.js`, `subpackages\bootstrap\game.js`, and `check_obfuscated_package --allow-missing-manifest`.
- Current probe package sizes: main package 1,764,892 bytes, `main` subpackage 3,294,076 bytes, `bootstrap` subpackage 3,818,804 bytes, total local package 8,877,772 bytes.
- Remaining: user should rerun the probe package and provide `[MLDDX boot]` lines around `loadSubpackage start main`, `subpackage main game.js begin`, and `subpackage main index.js required/error`.

## 2026-06-11 Subpackage root-name mapping probe
- User reran the subpackage entry probe; trace still stopped at `loadSubpackage start main` and did not enter `subpackages\main\game.js`.
- Added a temporary mapping in the `wx.loadSubpackage` probe so Cocos bundle names are passed to WeChat as roots: `main -> subpackages/main`, `bootstrap -> subpackages/bootstrap`.
- Verification passed: `node --check build\wechatgame-mlddx-obf\game.js` and `check_obfuscated_package --allow-missing-manifest`.
- Current probe package sizes: main package 1,765,127 bytes, `main` subpackage 3,294,076 bytes, `bootstrap` subpackage 3,818,804 bytes, total local package 8,878,007 bytes.
- Remaining: user should rerun and check whether logs show `loadSubpackage start main as subpackages/main`, progress/success, or `subpackage main game.js begin`.

## 2026-06-11 Root-only subpackage declaration probe
- User reran the root-name mapping probe; trace still stopped at `loadSubpackage start main as subpackages/main`.
- Updated `game.json` subpackage declarations to root-only entries: `{"root":"subpackages/main"}` and `{"root":"subpackages/bootstrap"}`. The temporary load mapping still passes the root path to WeChat.
- Verification passed: `game.json` parses, `check_obfuscated_package --allow-missing-manifest`, and `audit_upload_package`.
- Current probe package sizes: main package 1,765,023 bytes, `main` subpackage 3,294,076 bytes, `bootstrap` subpackage 3,818,804 bytes, total local package 8,877,903 bytes.
- Remaining: user should rerun and check whether WeChat now emits subpackage progress or enters `subpackages\main\game.js`.

## 2026-06-11 U1 no-WeChat-subpackage upload candidate
- User screenshot showed the root-only package still stuck on the Cocos splash screen; the trace reached a tiny `subpackages/probe` load and still did not callback.
- Stopped the manual WeChat subpackage route and generated `build\wechatgame-mlddx-u1-obf` instead.
- U1 uses the previously smoke-tested struct6-level obfuscation settings: `controlFlowThreshold: 0.08`, `transformObjectKeys: true`, `stringArrayThreshold: 0.42`, and `stringArrayCallsTransformThreshold: 0.14`.
- U1 `assets\main\index.js` size is `1,116,142` bytes before remote-bundle processing.
- Ran lossless PNG optimization on U1: 100 scanned, 91 changed, 3,108,856 bytes saved.
- Added `tools\mlddx\prepare_remote_upload_candidate.js` to reproducibly move Cocos remote bundles out of the local package.
- Moved local `assets\remote` and `assets\bootstrap` to OSS staging under `oss-upload\mlddx\remote\remote` and `oss-upload\mlddx\remote\bootstrap`.
- Kept required local bundle scripts at `src\bundle-scripts\remote\index.js` and `src\bundle-scripts\bootstrap\index.js`.
- Updated U1 settings: `server` is `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/`, `remoteBundles` is `remote,bootstrap`, and `subpackages` is empty.
- Updated U1 `game.json` so it has no WeChat `subpackages` or `gameSubpackages`.
- Removed U1 `project.private.config.json` and `obfuscation-manifest.json`.

## U1 verification
- `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-u1-obf --allow-missing-manifest` passed: 6 JS files scanned, 2.92 MB.
- `node tools\mlddx\audit_upload_package.js build\wechatgame-mlddx-u1-obf` passed: 49 files, 3,062,622 bytes, no private config, no obfuscation manifest, no sensitive text hits, `uploadWithSourceMap: false`, `engine.debug: false`.
- `node tools\mlddx\check_package_guards.js`, `check_assetservice_paths.js`, and `check_cocos_scene_resource_refs.js` passed.
- `node --check` passed for U1 `game.js`, `src\bundle-scripts\remote\index.js`, and `src\bundle-scripts\bootstrap\index.js`.
- Confirmed U1 has no local `subpackages` directory, no `game.json` subpackage fields, local assets are only `internal`, `main`, and `resources`.
- First OSS upload attempt failed before uploading any object because `ossutil` used the Beijing endpoint and the target prefix was missing one `remote/` segment.
- Retried with `-e oss-cn-hangzhou.aliyuncs.com --region cn-hangzhou` to target `oss://game-mlddx/mlddx/remote/`; upload succeeded with 117 updated objects and 1003 skipped objects.
- Verified anonymous HTTPS GET:
  - `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/remote/remote/config.json` returned 200, 66,228 bytes.
  - `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/remote/bootstrap/config.json` returned 200, 3,700 bytes.
- Current test target is `build\wechatgame-mlddx-u1-obf`; do not use the temporary traced `build\wechatgame-mlddx-obf` package for upload until U1 is smoke-tested and promoted.

## 2026-06-11 U1 promoted to official
- User smoke-tested `build\wechatgame-mlddx-u1-obf` and reported it can run.
- Replaced the temporary traced official package `build\wechatgame-mlddx-obf` with the tested U1 contents.
- Removed `project.private.config.json` from the promoted official package.
- Final official package size is `3,063,267` bytes / `2.92 MB`, with 49 files.
- Final official settings keep `assets/main` local, set `remoteBundles` to `remote,bootstrap`, and keep Cocos/WeChat `subpackages` empty.
- Final official `game.json` has no WeChat `subpackages` or `gameSubpackages`.
- Verification passed after promotion:
  - `node tools\mlddx\check_obfuscated_package.js --package build\wechatgame-mlddx-obf --allow-missing-manifest`
  - `node tools\mlddx\audit_upload_package.js build\wechatgame-mlddx-obf`
  - `node tools\mlddx\check_package_guards.js`
  - `node tools\mlddx\check_assetservice_paths.js`
  - `node tools\mlddx\check_cocos_scene_resource_refs.js`
  - `node --check build\wechatgame-mlddx-obf\game.js`
- Current final upload target is `build\wechatgame-mlddx-obf`.
