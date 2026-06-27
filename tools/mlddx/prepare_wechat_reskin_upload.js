const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');

const DEFAULT_BUNDLES = 'remote,bootstrap';
const DEFAULT_OBFUSCATION_FLAGS = [
  '--control-flow',
  '--control-flow-threshold',
  '0.08',
  '--transform-object-keys',
  '--string-array-threshold',
  '0.42',
  '--string-array-calls-transform-threshold',
  '0.14',
];

function parseArgs(argv) {
  const args = {
    name: '',
    source: '',
    output: '',
    server: '',
    ossRoot: '',
    bundles: DEFAULT_BUNDLES,
    urlCheck: false,
    skipSourceNameCheck: false,
    skipPngOptimize: false,
    skipAudit: false,
  };

  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--name') args.name = requireValue(argv, ++index, arg);
    else if (arg === '--source') args.source = requireValue(argv, ++index, arg);
    else if (arg === '--output') args.output = requireValue(argv, ++index, arg);
    else if (arg === '--server') args.server = requireValue(argv, ++index, arg);
    else if (arg === '--oss-root') args.ossRoot = requireValue(argv, ++index, arg);
    else if (arg === '--bundles') args.bundles = requireValue(argv, ++index, arg);
    else if (arg === '--url-check') args.urlCheck = requireValue(argv, ++index, arg) === 'true';
    else if (arg === '--skip-source-name-check') args.skipSourceNameCheck = true;
    else if (arg === '--skip-png-optimize') args.skipPngOptimize = true;
    else if (arg === '--skip-audit') args.skipAudit = true;
    else if (arg === '--help') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!args.name && !args.source) {
    throw new Error('Either --name or --source is required');
  }

  if (!args.name) {
    args.name = inferNameFromSource(args.source);
  }

  if (!args.source) args.source = `build/wechatgame-${args.name}`;
  if (!args.output) args.output = `build/wechatgame-${args.name}-obf`;
  if (!args.ossRoot) args.ossRoot = `oss-upload/${args.name}`;
  if (!args.server) args.server = defaultServerForName(args.name);

  return args;
}

function requireValue(argv, index, flag) {
  const value = argv[index];
  if (!value || value.startsWith('--')) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

function printHelp() {
  console.log([
    'Usage:',
    '  node tools/mlddx/prepare_wechat_reskin_upload.js --name fxxrz',
    '',
    'Options:',
    '  --name <key>                  Theme key, e.g. fxxrz, zllb, hsxns.',
    '  --source <dir>                Normal Cocos WeChat build. Default: build/wechatgame-<name>',
    '  --output <dir>                Final local upload candidate. Default: build/wechatgame-<name>-obf',
    '  --server <url>                Cocos remote server root. Default: OSS <name>/wechat/ prefix.',
    '  --oss-root <dir>              Local OSS staging root. Default: oss-upload/<name>',
    `  --bundles <names>             Remote bundles. Default: ${DEFAULT_BUNDLES}`,
    '  --url-check <true|false>      project.config urlCheck. Default: false',
    '  --skip-source-name-check      Skip rebuilt source module-name check.',
    '  --skip-png-optimize           Skip lossless PNG optimization.',
    '  --skip-audit                  Skip final upload audit.',
    '',
    'Pipeline:',
    '  normal package -> U1-level JS obfuscation -> PNG optimize -> remote bundle staging -> final audit',
  ].join('\n'));
}

function inferNameFromSource(source) {
  const normalized = slash(source);
  const match = /(?:^|\/)wechatgame-([^/]+?)(?:-obf)?$/.exec(normalized);
  if (!match) throw new Error(`Cannot infer --name from --source: ${source}`);
  return match[1];
}

function defaultServerForName(name) {
  if (name === 'mlddx') return 'https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/mlddx/';
  return `https://game-mlddx.oss-cn-hangzhou.aliyuncs.com/${name}/wechat/`;
}

function slash(value) {
  return value.replace(/\\/g, '/');
}

function resolveInsideRoot(label, target) {
  const resolved = path.resolve(root, target);
  const relative = path.relative(root, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`${label} must stay inside workspace: ${target}`);
  }
  return resolved;
}

function runStep(label, command, stepArgs, options = {}) {
  console.log(`\n== ${label} ==`);
  console.log([command, ...stepArgs].join(' '));
  const result = spawnSync(command, stepArgs, {
    cwd: root,
    stdio: 'inherit',
    shell: false,
    ...options,
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status}`);
  }
}

function nodeScript(scriptPath, args = []) {
  runStep(scriptPath, process.execPath, [scriptPath, ...args]);
}

function nodeCheck(filePath) {
  runStep(`node --check ${slash(path.relative(root, filePath))}`, process.execPath, [
    '--check',
    slash(path.relative(root, filePath)),
  ]);
}

function pythonScript(scriptPath, args = []) {
  runStep(scriptPath, process.env.PYTHON || 'python', [scriptPath, ...args]);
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

function dirBytes(dir) {
  return listFiles(dir).reduce((sum, file) => sum + fs.statSync(file).size, 0);
}

function assertPackageShape(outputDir, bundles) {
  const requiredLocal = [
    'assets/main',
    'assets/resources',
    'project.config.json',
    'src/settings.json',
    'game.json',
  ];
  for (const rel of requiredLocal) {
    const full = path.join(outputDir, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required upload package entry: ${rel}`);
  }

  for (const bundleName of bundles) {
    const localBundle = path.join(outputDir, 'assets', bundleName);
    if (fs.existsSync(localBundle)) throw new Error(`Remote bundle still local: assets/${bundleName}`);

    const bundleScript = path.join(outputDir, 'src', 'bundle-scripts', bundleName, 'index.js');
    if (!fs.existsSync(bundleScript)) {
      throw new Error(`Missing local Cocos remote bundle script: src/bundle-scripts/${bundleName}/index.js`);
    }
  }
}

function checkJsEntrypoints(outputDir, bundles) {
  const files = ['game.js'];
  for (const bundleName of bundles) {
    files.push(`src/bundle-scripts/${bundleName}/index.js`);
  }

  for (const rel of files) {
    nodeCheck(path.join(outputDir, rel));
  }
}

function main() {
  const args = parseArgs(process.argv);
  const sourceDir = resolveInsideRoot('source', args.source);
  const outputDir = resolveInsideRoot('output', args.output);
  const ossRoot = resolveInsideRoot('oss-root', args.ossRoot);
  const bundles = args.bundles.split(',').map((item) => item.trim()).filter(Boolean);

  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    throw new Error(`Source package does not exist: ${args.source}`);
  }
  if (!slash(path.relative(root, sourceDir)).startsWith('build/')) {
    throw new Error('--source must be under build/');
  }
  if (!slash(path.relative(root, outputDir)).startsWith('build/')) {
    throw new Error('--output must be under build/');
  }
  if (!args.output.endsWith('-obf')) {
    throw new Error('--output must end with -obf');
  }
  if (bundles.length === 0) throw new Error('--bundles must not be empty');

  if (!args.skipSourceNameCheck) {
    nodeScript('tools/mlddx/check_rebuilt_source_obfuscation.js', ['--build', args.source]);
  }

  nodeScript('tools/mlddx/obfuscate_wechat_package.js', [
    '--source',
    args.source,
    '--output',
    args.output,
    ...DEFAULT_OBFUSCATION_FLAGS,
  ]);

  if (!args.skipPngOptimize) {
    pythonScript('tools/mlddx/optimize_pngs_lossless.py', ['--package', args.output]);
  }

  nodeScript('tools/mlddx/prepare_remote_upload_candidate.js', [
    '--package',
    args.output,
    '--oss-root',
    args.ossRoot,
    '--server',
    args.server,
    '--bundles',
    bundles.join(','),
    '--url-check',
    String(args.urlCheck),
  ]);

  assertPackageShape(outputDir, bundles);
  nodeScript('tools/mlddx/check_obfuscated_package.js', [
    '--package',
    args.output,
    '--allow-missing-manifest',
  ]);
  checkJsEntrypoints(outputDir, bundles);

  if (!args.skipAudit) {
    nodeScript('tools/mlddx/audit_upload_package.js', [args.output]);
  }

  const outputBytes = dirBytes(outputDir);
  const stagedBytes = fs.existsSync(ossRoot) ? dirBytes(ossRoot) : 0;
  console.log('\nwechat reskin upload candidate ready');
  console.log(`package: ${slash(path.relative(root, outputDir))} (${outputBytes} bytes)`);
  console.log(`oss staging: ${slash(path.relative(root, ossRoot))} (${stagedBytes} bytes)`);
  console.log(`server: ${args.server}`);
}

main();
