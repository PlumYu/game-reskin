const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const EXPECTED_WECHAT_APPID = 'wx04d1fcb24982230f';
const EXPECTED_BYTEDANCE_APPID = 'ttd0f3a64e4e94dc9702';

const failures = [];
const notes = [];

function rel(file) {
  return path.relative(root, file).replace(/\\/g, '/');
}

function readJson(relativePath, required = true) {
  const file = path.join(root, relativePath);
  if (!fs.existsSync(file)) {
    if (required) failures.push(`${relativePath}: missing file`);
    else notes.push(`${relativePath}: skipped missing generated file`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    failures.push(`${relativePath}: invalid JSON: ${error.message}`);
    return null;
  }
}

function expectEqual(label, actual, expected) {
  if (actual !== expected) {
    failures.push(`${label}: expected ${expected}, got ${actual}`);
  }
}

function checkTaskAppids(relativePath, expectedAppid) {
  const json = readJson(relativePath);
  if (!json) return;

  const taskOptionsMap = json.builder && json.builder.taskOptionsMap;
  if (!taskOptionsMap || typeof taskOptionsMap !== 'object') {
    failures.push(`${relativePath}: missing builder.taskOptionsMap`);
    return;
  }

  for (const [taskId, task] of Object.entries(taskOptionsMap)) {
    expectEqual(`${relativePath} task ${taskId} appid`, task && task.appid, expectedAppid);
  }
}

function checkBuilderCommon(relativePath, expected) {
  const json = readJson(relativePath);
  if (!json) return;

  const common = json.builder && json.builder.common;
  if (!common || typeof common !== 'object') {
    failures.push(`${relativePath}: missing builder.common`);
    return;
  }

  if (expected.platform) expectEqual(`${relativePath} common platform`, common.platform, expected.platform);
  if (expected.outputName) expectEqual(`${relativePath} common outputName`, common.outputName, expected.outputName);
  if (expected.name) expectEqual(`${relativePath} common name`, common.name, expected.name);
}

function checkGeneratedWechatPackage() {
  const relativePath = 'build/wechatgame-mlddx/project.config.json';
  const json = readJson(relativePath, false);
  if (!json) return;

  expectEqual(`${relativePath} appid`, json.appid, EXPECTED_WECHAT_APPID);
  const setting = json.setting || {};
  if (setting.uploadWithSourceMap !== false) {
    failures.push(`${relativePath}: setting.uploadWithSourceMap must be false before upload`);
  }
}

function checkGeneratedBytedancePackage() {
  const relativePath = 'build/bytedance-mlddx/project.config.json';
  const json = readJson(relativePath, false);
  if (!json) return;

  expectEqual(`${relativePath} appid`, json.appid, EXPECTED_BYTEDANCE_APPID);
}

function checkGeneratedSettings(relativePath) {
  const json = readJson(relativePath, false);
  if (!json) return;

  const debug = json.engine && json.engine.debug;
  if (debug !== false) {
    failures.push(`${relativePath}: engine.debug must be false for review builds`);
  }
}

checkBuilderCommon('profiles/v2/packages/wechatgame.json', {
  platform: 'wechatgame',
  outputName: 'wechatgame-mlddx',
  name: 'mlddx',
});
checkTaskAppids('profiles/v2/packages/wechatgame.json', EXPECTED_WECHAT_APPID);

checkBuilderCommon('profiles/v2/packages/bytedance-mini-game.json', {
  platform: 'bytedance-mini-game',
  outputName: 'bytedance-mlddx',
  name: 'mlddx',
});
checkTaskAppids('profiles/v2/packages/bytedance-mini-game.json', EXPECTED_BYTEDANCE_APPID);

checkGeneratedWechatPackage();
checkGeneratedBytedancePackage();
checkGeneratedSettings('build/wechatgame-mlddx/src/settings.json');
checkGeneratedSettings('build/bytedance-mlddx/src/settings.json');

for (const note of notes) {
  console.log(note);
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  throw new Error(`Package guard failed: ${failures.length}`);
}

console.log('package guards ok');
