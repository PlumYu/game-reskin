# MLDDX Obfuscation Plan

- Workspace: `E:\project\mlddx-obf-work` no-git copy.
- Original repo `E:\project\game-reskin` also has the survival double-click source fix, but this final promotion only changed the no-git build package.
- Current official package: `build\wechatgame-mlddx-obf`; it contains rebuilt deep3, the survival double-click fix, and P4 property mangle.
- Rejected candidate `build\wechatgame-mlddx-p1-obf` was removed after it failed WeChat DevTools runtime with Cocos `addComponent` error 3804.
- Current official package: `build\wechatgame-mlddx-obf`; it now contains P7 exact Terser property mangle for platform/bootstrap private fields on top of P6b/P5b/P4/deep3, excluding TypeScript/Cocos accessor names.
- Source build kept for reference/rebuild: `build\wechatgame-mlddx`.
- Current mlddx build dirs are `build\wechatgame-mlddx`, `build\wechatgame-mlddx-obf`, rejected `build\wechatgame-mlddx-p5-obf`, promoted candidate `build\wechatgame-mlddx-p5b-obf`, candidate `build\wechatgame-mlddx-p6-obf`, promoted candidate `build\wechatgame-mlddx-p6b-obf`, and promoted candidate `build\wechatgame-mlddx-p7-obf`.
- Final official package size is 18.91 MB with about 1.09 MB under the 20 MB limit.
- P4 candidate size is 19.07 MB with about 0.93 MB under the 20 MB limit.
- Final checks passed: obfuscated package, package guards, asset service paths, and Cocos scene resource refs.
- Keep stable: Cocos scene component ccclass names, scene node names, click handler names, resource paths, platform APIs, storage keys, cloud payload keys.
- Current stable test/upload target: `build\wechatgame-mlddx-obf`.
- P5 was rejected in WeChat DevTools because accessor names `currentLevel` and `totalCoins` were mangled; P5b removes those two names from the property mangle regex and passed the user smoke test.
- P6 candidate had a minor settlement 5x reward button copy-state issue in no-ad/failure flow. P6b fixes the copy-state issue and has been promoted to official.
- P6 minimum viable change: add a small exact property-mangle layer for code-created global HUD private fields and browser preview capsule constants only.
- Current stable test/upload target: `build\wechatgame-mlddx-obf`.
- P7 candidate has been promoted to official after user smoke testing.
- P7 minimum viable change: add a small exact property-mangle layer for platform/bootstrap private fields only.
- P7 success criteria met: user WeChat runtime smoke test passed, no mangle of TS/Cocos accessor names, no scene/prefab names touched, package/resource/import/scene/TypeScript checks pass, and package is 18.91 MB.
- Further high-risk property/resource obfuscation should only be done as a separate candidate and smoke-tested before promotion.

## P8 plan
- Minimum change: derive `build\wechatgame-mlddx-p8-obf` from the current official P7 manifest and append exact internal service/debug property names only.
- Assumptions: the selected P8 fields are ordinary TypeScript instance fields, not Cocos scene/prefab serialized names, platform payload keys, save-data keys, or TypeScript accessor names.
- Exclusions remain: `currentLevel`, `totalCoins`, `appId`, `token`, `openID`, generic UI/component suffixes, scene node names, and resource paths.
- Success criteria: P8 candidate package generates, PNG lossless optimization runs, package stays under 20 MB, automated guards pass, and the user smoke-tests it in WeChat DevTools before promotion.
- P8 generation and automated checks are complete; current candidate for user smoke testing is `build\wechatgame-mlddx-p8-obf`.

## P9 plan
- Minimum change: derive `build\wechatgame-mlddx-p9-obf` from the current official P8 manifest and append exact private service/debug method names only.
- Assumptions: the selected P9 names are normal TypeScript method properties used through direct dot references, not Cocos lifecycle names, scene button callbacks, platform API keys, or save-data keys.
- Exclusions remain: Cocos lifecycle/event entry names (`onLoad`, `start`, `update`), scene click handlers, platform API/payload fields, TypeScript accessors, generic UI/component suffixes, node names, and resource paths.
- Success criteria: P9 candidate package generates, PNG lossless optimization runs, package stays under 20 MB, automated guards pass, and the user smoke-tests it in WeChat DevTools before final upload/promotion.
- P9 generation and automated checks are complete; current candidate for user smoke testing is `build\wechatgame-mlddx-p9-obf`.
- P9 has been user-tested and promoted; current final upload target is `build\wechatgame-mlddx-obf`.


## 2026-06-11 OSS remote-resource upload fix
- Minimum change: keep the tested P9/deep package, move only Cocos `remote` bundle assets to OSS, and declare `main` plus `bootstrap` as WeChat subpackages.
- OSS server root: `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx`.
- Success criteria: main package below 4 MB, each local subpackage below 4 MB, remote assets staged for OSS with original `assets/remote` layout, upload package guards pass, and user smoke-tests after uploading OSS files.
- Current package layout: local `main` and `bootstrap` bundles live under `subpackages/`, remote bundle assets live on OSS under `/mlddx/remote/remote/`, and the required local remote bundle script is kept at `src/bundle-scripts/remote/index.js`.
- Current test/upload target: `build\wechatgame-mlddx-obf`.

## 2026-06-11 U1 no-WeChat-subpackage upload plan
- Supersedes the manual WeChat subpackage approach above; the probe package showed `wx.loadSubpackage` does not callback even for a tiny test package.
- Minimum change: generate `build\wechatgame-mlddx-u1-obf` with the previously smoke-tested struct6-level JS obfuscation, keep `assets/main` local, and move only `remote` plus `bootstrap` to Cocos remote bundles on OSS.
- Assumptions: reducing the `main/index.js` obfuscation level is acceptable for uploadability because source module renames remain, no source maps are uploaded, and the main package must be under 4 MB.
- Success criteria: local package below 4 MB, `game.json` has no WeChat subpackages, `settings.assets.subpackages` is empty, `settings.assets.remoteBundles` is `remote,bootstrap`, OSS `config.json` files return HTTP 200, automated upload audits pass, and the user smoke-tests `build\wechatgame-mlddx-u1-obf` in WeChat DevTools.
- Status: met and promoted. Current final upload target is `build\wechatgame-mlddx-obf`, which now contains the user-tested U1 package.
