const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const mapFile = path.join(__dirname, 'source_obfuscation_map.json');

function parseArgs(argv) {
  const args = {
    build: 'build/wechatgame-mlddx',
  };

  for (let index = 2; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--build') {
      args.build = argv[++index];
      if (!args.build) throw new Error('--build requires a value');
    } else if (arg === '--help') {
      console.log('Usage: node tools/mlddx/check_rebuilt_source_obfuscation.js [--build build/wechatgame-mlddx]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (entry.isFile() && predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

function base(relativePath) {
  return path.basename(relativePath, '.ts');
}

function rel(fullPath) {
  return path.relative(root, fullPath).replace(/\\/g, '/');
}

function main() {
  const args = parseArgs(process.argv);
  const buildRoot = path.resolve(root, args.build);
  const entries = JSON.parse(fs.readFileSync(mapFile, 'utf8')).entries || [];
  const oldModuleNames = entries.map(entry => `${base(entry.oldFile)}.ts`);
  const newModuleNames = entries.map(entry => `${base(entry.newFile)}.ts`);
  const jsFiles = walkFiles(buildRoot, file => file.endsWith('.js'));

  if (jsFiles.length === 0) {
    throw new Error(`no JavaScript files found under ${args.build}`);
  }

  const oldHits = [];
  const newHits = new Set();

  for (const file of jsFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const oldName of oldModuleNames) {
      if (text.includes(oldName)) {
        oldHits.push(`${rel(file)} contains ${oldName}`);
      }
    }
    for (const newName of newModuleNames) {
      if (text.includes(newName)) {
        newHits.add(newName);
      }
    }
  }

  if (oldHits.length > 0) {
    for (const hit of oldHits.slice(0, 40)) {
      console.error(hit);
    }
    if (oldHits.length > 40) {
      console.error(`... ${oldHits.length - 40} more old module hits`);
    }
    throw new Error(`rebuilt package still contains old source module names: ${oldHits.length}`);
  }

  const missingNewNames = newModuleNames.filter(name => !newHits.has(name));
  if (missingNewNames.length > 0) {
    for (const name of missingNewNames) {
      console.error(`new module name not found in build: ${name}`);
    }
    throw new Error(`rebuilt package does not contain expected renamed modules: ${missingNewNames.length}`);
  }

  console.log(`rebuilt source module names ok: ${newHits.size}/${newModuleNames.length}`);
}

main();
