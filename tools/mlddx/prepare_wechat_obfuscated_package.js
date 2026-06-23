const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const DEFAULT_SOURCE = 'build/wechatgame-mlddx';
const DEFAULT_OUTPUT = 'build/wechatgame-mlddx-obf';

const OBFUSCATE_BOOLEAN_FLAGS = new Set([
  '--keep-console',
  '--control-flow',
  '--no-control-flow',
  '--include-helper-bundle',
  '--include-empty-bundles',
  '--split-strings',
  '--dead-code',
  '--no-dead-code',
  '--transform-object-keys',
  '--no-transform-object-keys',
  '--numbers-to-expressions',
  '--no-numbers-to-expressions',
  '--no-mangle-properties',
  '--rename-properties-safe',
  '--rename-properties-unsafe',
  '--no-rename-properties',
  '--string-array-calls-transform',
  '--no-string-array-calls-transform',
  '--string-array-wrappers-chained-calls',
  '--no-string-array-wrappers-chained-calls',
  '--unicode-escape-sequence',
]);

const OBFUSCATE_VALUE_FLAGS = new Set([
  '--control-flow-threshold',
  '--split-strings-chunk-length',
  '--dead-code-threshold',
  '--string-array-calls-transform-threshold',
  '--string-array-threshold',
  '--string-array-wrappers-count',
  '--string-array-wrappers-parameters-max-count',
  '--string-array-wrappers-type',
  '--mangle-properties-regex',
  '--seed',
]);

function parseArgs(argv) {
  const args = {
    source: DEFAULT_SOURCE,
    output: DEFAULT_OUTPUT,
    skipTs: false,
    skipSourceNameCheck: false,
    obfuscateFlags: [],
  };

  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--source') {
      args.source = requireValue(argv, ++index, arg);
    } else if (arg === '--output') {
      args.output = requireValue(argv, ++index, arg);
    } else if (arg === '--skip-ts') {
      args.skipTs = true;
    } else if (arg === '--skip-source-name-check') {
      args.skipSourceNameCheck = true;
    } else if (OBFUSCATE_BOOLEAN_FLAGS.has(arg)) {
      args.obfuscateFlags.push(arg);
    } else if (OBFUSCATE_VALUE_FLAGS.has(arg)) {
      args.obfuscateFlags.push(arg, requireValue(argv, ++index, arg));
    } else if (arg === '--help') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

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
    '  node tools/mlddx/prepare_wechat_obfuscated_package.js [options]',
    '',
    'Options:',
    `  --source <dir>                  Source WeChat build package. Default: ${DEFAULT_SOURCE}`,
    `  --output <dir>                  Output obfuscated package. Default: ${DEFAULT_OUTPUT}`,
    '  --skip-ts                       Skip the TypeScript no-emit check.',
    '  --skip-source-name-check        Skip rebuilt source module name check.',
    '  --keep-console                  Forwarded to the obfuscation step.',
    '  --control-flow                  Forwarded to the obfuscation step.',
    '  --no-control-flow               Forwarded to the obfuscation step.',
    '  --control-flow-threshold <0-1>  Forwarded to the obfuscation step.',
    '  --include-helper-bundle          Forwarded to the obfuscation step.',
    '  --include-empty-bundles          Forwarded to the obfuscation step.',
    '  --split-strings                 Forwarded to the obfuscation step.',
    '  --split-strings-chunk-length <n> Forwarded to the obfuscation step.',
    '  --dead-code                     Forwarded to the obfuscation step.',
    '  --dead-code-threshold <0-1>     Forwarded to the obfuscation step.',
    '  --transform-object-keys         Forwarded to the obfuscation step.',
    '  --numbers-to-expressions        Forwarded to the obfuscation step.',
    '  --mangle-properties-regex <re>  Forwarded to the obfuscation step.',
    '  --no-mangle-properties          Forwarded to the obfuscation step.',
    '  --rename-properties-safe        Forwarded to the obfuscation step.',
    '  --rename-properties-unsafe      Forwarded to the obfuscation step.',
    '  --no-rename-properties          Forwarded to the obfuscation step.',
    '  --string-array-calls-transform  Forwarded to the obfuscation step.',
    '  --no-string-array-calls-transform',
    '                                  Forwarded to the obfuscation step.',
    '  --string-array-calls-transform-threshold <0-1>',
    '                                  Forwarded to the obfuscation step.',
    '  --string-array-threshold <0-1>   Forwarded to the obfuscation step.',
    '  --string-array-wrappers-count <n>',
    '                                  Forwarded to the obfuscation step.',
    '  --string-array-wrappers-parameters-max-count <n>',
    '                                  Forwarded to the obfuscation step.',
    '  --string-array-wrappers-type <variable|function>',
    '                                  Forwarded to the obfuscation step.',
    '  --no-string-array-wrappers-chained-calls',
    '                                  Forwarded to the obfuscation step.',
    '  --unicode-escape-sequence        Forwarded to the obfuscation step.',
    '  --seed <number>                 Forwarded to the obfuscation step.',
  ].join('\n'));
}

function runStep(label, command, args) {
  console.log(`\n== ${label} ==`);
  console.log([command, ...args].join(' '));
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status}`);
  }
}

function nodeScript(scriptPath, args = []) {
  runStep(scriptPath, process.execPath, [scriptPath, ...args]);
}

function runTypeScriptCheck() {
  const localTsc = path.join(root, 'temp', 'obfuscator-tools', 'node_modules', 'typescript', 'bin', 'tsc');
  if (fs.existsSync(localTsc)) {
    runStep('typescript no-emit', process.execPath, [
      localTsc,
      '--noEmit',
      '--pretty',
      'false',
    ]);
    return;
  }

  if (process.platform === 'win32') {
    runStep('typescript no-emit', 'cmd.exe', [
      '/d',
      '/s',
      '/c',
      'npx -p typescript@5.4.5 tsc --noEmit --pretty false',
    ]);
    return;
  }

  runStep('typescript no-emit', 'npx', [
    '-p',
    'typescript@5.4.5',
    'tsc',
    '--noEmit',
    '--pretty',
    'false',
  ]);
}

function main() {
  const args = parseArgs(process.argv);

  if (!args.skipSourceNameCheck) {
    nodeScript('tools/mlddx/check_rebuilt_source_obfuscation.js', [
      '--build',
      args.source,
    ]);
  }

  nodeScript('tools/mlddx/obfuscate_wechat_package.js', [
    '--source',
    args.source,
    '--output',
    args.output,
    ...args.obfuscateFlags,
  ]);

  nodeScript('tools/mlddx/check_obfuscated_package.js', [
    '--package',
    args.output,
  ]);

  nodeScript('tools/mlddx/check_package_guards.js');
  nodeScript('tools/mlddx/check_assetservice_paths.js');
  nodeScript('tools/mlddx/check_relative_imports.js');
  nodeScript('tools/mlddx/check_cocos_scene_resource_refs.js');

  if (!args.skipTs) {
    runTypeScriptCheck();
  }

  console.log(`\npreflight ok: ${args.output}`);
}

main();
