# MLDDX Source Obfuscation Findings

- Current workspace is `E:\project\mlddx-obf-work`; it has no `.git`.
- Built WeChat `assets/main/index.js` keeps virtual module names such as `CatHomeMenuPanel.ts` and `CatGlobalHud.ts`, so source filename obfuscation should change future rebuilt package module names.
- `assets/scene.scene` binds `DrawGrid` by serialized script type and has scene click handlers `useHint`, `showHint`, `clearMarkers`, and `toggleCoordinates`; these names stay unchanged in batch 1.
- `assets/Core/UIConfig.ts` imports panel factory functions by file path, making panel module file renaming a low-risk first source layer.
- `assets/Core/UIManager.ts` imports the global HUD by file path and creates it in code; `@ccclass('UIManager')` stays unchanged.
- `temp/tsconfig.cocos.json` is absent from the no-git copy, so TypeScript no-emit must wait until Cocos Creator regenerates temp files.

## 2026-06-10 package-size findings
- The previous official package `build\wechatgame-mlddx-obf` is struct6 content and remains user-smoke-tested; exact size was 20,920,293 bytes / 19.951 MB with about 50 KB headroom.
- Higher control-flow-only candidates passed but were too close to the 20 MB limit: struct7 left 32.2 KB, struct8 left 17.1 KB.
- Pillow 12.2.0 is available from the Codex bundled Python runtime and can losslessly recompress build PNGs.
- Lossless PNG recompression scanned 100 PNG files, changed 91, and saved 3,108,856 bytes while verifying RGBA pixel equality before replacement.
- Deep2 uses stronger JS obfuscation plus PNG recompression and ends at 18.143 MB with about 1.857 MB headroom.
- Do not delete duplicate Cocos bundle PNG files by filename/hash alone; references are managed through generated asset configs and simple deletion may break bundle loading.

## 2026-06-11 property-mangle findings
- The current official package is `build\wechatgame-mlddx-obf`; do not promote over it until the user smoke-tests a candidate.
- `javascript-obfuscator` `renameProperties` is not usable on the current Cocos main package: it produced `Maximum call stack size exceeded` even with reduced settings.
- Terser property mangle works as a safer next-step candidate when constrained by regex, protected Cocos/prefab fields, and a shared name cache across processed files.
- P1 candidate `build\wechatgame-mlddx-p1-obf` passed automated package, config, resource, import, scene-ref, and TypeScript checks; WeChat DevTools runtime smoke test is still required.
- P1 failed the real WeChat DevTools smoke test with Cocos `addComponent` error 3804. Avoid generic property regex suffixes such as `Sprite`, `Label`, `Button`, and `Panel`; they can affect Cocos component constructors or UI factory namespace fields.
- P2 narrows property mangle to exact private state/cache names and passes automated checks, but still requires a WeChat DevTools smoke test before promotion.
- User smoke-tested P2 successfully; P2 has been promoted to official `build\wechatgame-mlddx-obf`.
- P3 expands property mangle only to internal cache/audio/celebration/timer/perf/ad-lock state and passes automated checks. It still needs WeChat DevTools smoke testing before promotion.
- User smoke-tested P3 successfully; P3 has been promoted to official `build\wechatgame-mlddx-obf`.
- P4 expands property mangle to exact private panel-state fields, passed automated checks, passed user WeChat DevTools smoke testing, and has been promoted to official `build\wechatgame-mlddx-obf`.
- The official P4 package should not include `project.private.config.json`; remove it if WeChat DevTools writes it into the package before upload.
- P5 keeps P4 structural settings unchanged and adds exact property mangle for main board runtime fields. It passed automated checks and needs WeChat DevTools smoke testing before promotion.
- Candidate packages generated from `build\wechatgame-mlddx` must run PNG lossless optimization before final package check; otherwise the copied raw Cocos PNGs push the package above 20 MB.
- P5 failed WeChat DevTools runtime because mangling accessor names `currentLevel` and `totalCoins` made `syncProgressLabels` read `this.totalCoins` as `undefined`; do not mangle TypeScript/Cocos accessor names.
- P5b excludes `currentLevel` and `totalCoins`, passed automated checks and user WeChat DevTools smoke testing, and has been promoted to official `build\wechatgame-mlddx-obf`.
- P6 exact property mangle for code-created global HUD private fields and browser preview capsule constants passed automated checks and user smoke testing, but had a minor settlement 5x reward button copy-state issue in the no-ad/failure path.
- P6b fixes the settlement 5x reward button copy-state issue, passed automated checks and user focused smoke testing, and has been promoted to official `build\wechatgame-mlddx-obf`.
- P7 exact property mangle for platform/bootstrap private fields passed automated checks and user WeChat DevTools smoke testing; it deliberately excludes external/platform object names such as `appId`, `token`, and `openID`, and has been promoted to official `build\wechatgame-mlddx-obf`.
- P8 exact property mangle for cloud-sync, idle-interstitial, SFX, and perf-debug internal state passed automated checks. It should remain a candidate until WeChat DevTools smoke testing confirms runtime behavior.
- P8 field selection excludes accessors, external platform fields, storage payload fields, scene/prefab names, and generic UI suffixes; bracket-string access scan found no dynamic string-indexed uses for the selected P8 fields.
- P9 exact property mangle for private/internal service methods passed automated checks. It excludes Cocos lifecycle names, scene click handlers, platform payload fields, accessors, and generic UI/component suffixes.
- P9 should remain a candidate until WeChat DevTools smoke testing confirms runtime behavior, especially audio/BGM, idle interstitial no-ad path, and normal level settlement.


## 2026-06-11 WeChat 4MB package finding
- WeChat upload failed with error 80051 because all assets were treated as the main package: reported source size was about 19321 KB, over the 4 MB main-package limit.
- `assets/main` contains the obfuscated game JS `index.js` and should stay in the WeChat package as a subpackage rather than being served from OSS.
- `assets/bootstrap` is 3.642 MB and can be a WeChat subpackage. `assets/main` is 3.141 MB and can be a WeChat subpackage. `assets/remote` is 10.429 MB and is staged for OSS.

## 2026-06-11 OSS upload path correction
- Cocos 3.8 mini-game downloader loads a remote bundle from `assets.server + "remote/" + bundleName + "/config.json"`.
- For bundle name `remote`, the runtime URL is `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/remote/remote/config.json`, not `/mlddx/assets/remote/config.json`.
- `settings.assets.server` must include the trailing slash: `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/`.

## 2026-06-11 WeChat subpackage layout correction
- WeChat DevTools rejected roots `assets/main` and `assets/bootstrap` because mini-game subpackage roots must contain `game.js`.
- Cocos WeChat adapter maps `settings.assets.subpackages` to `subpackages/<bundle>/config.json` and calls `wx.loadSubpackage` by bundle name before loading those configs.
- The correct manual layout for these Cocos bundles is `subpackages/main` and `subpackages/bootstrap`, each with a `game.js` that requires its local `index.js`.

## 2026-06-11 remote bundle startup finding
- Cocos WeChat remote bundle loading still requires a local script at `src/bundle-scripts/remote/index.js` before it downloads `remote/remote/config.json` from the configured OSS server.
- Moving the whole `assets/remote` bundle to OSS without keeping this local script can leave the game stuck on the Cocos splash screen.

## 2026-06-11 manual WeChat subpackage finding
- The hand-built WeChat subpackage route is rejected for this upload fix: DevTools reached `wx.loadSubpackage` but did not emit progress, success, fail, or execute the subpackage `game.js`.
- A 63-byte `subpackages/probe` package also did not callback, so the issue is the manual subpackage/runtime contract, not the obfuscated `main` code alone.
- Do not keep patching the manual `wx.loadSubpackage` route for this package; prefer a local `assets/main` bundle under 4 MB plus Cocos remote bundles on OSS.
- Cocos remote bundles need local scripts at `src/bundle-scripts/<bundle>/index.js`; this applies to both `remote` and `bootstrap` when they are moved off the local package.
