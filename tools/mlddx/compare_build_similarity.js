const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..', '..');
const sourceDir = path.resolve(root, process.argv[2] || 'build/wechatgame-mlddx');
const targetDir = path.resolve(root, process.argv[3] || 'build/wechatgame-mlddx-obf');

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, base, out);
    } else if (entry.isFile()) {
      out.push(path.relative(base, fullPath).replace(/\\/g, '/'));
    }
  }
  return out;
}

function sha1(file) {
  return crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
}

function fileInfo(dir, rel) {
  const fullPath = path.join(dir, rel);
  const stat = fs.statSync(fullPath);
  return {
    size: stat.size,
    hash: sha1(fullPath),
    ext: path.extname(rel).toLowerCase(),
  };
}

function readTextSafe(file) {
  return fs.readFileSync(file, 'utf8');
}

function tokenizeJs(text) {
  const tokens = [];
  const re = /[A-Za-z_$][A-Za-z0-9_$]*|\d+(?:\.\d+)?|==={0,1}|!=={0,1}|=>|&&|\|\||[{}()[\].,;:+\-*/%<>=!?]/g;
  let match;
  while ((match = re.exec(text))) {
    const token = match[0];
    if (/^_0x[0-9a-f]+$/i.test(token)) {
      tokens.push('_0x');
    } else if (/^\d/.test(token)) {
      tokens.push('0');
    } else {
      tokens.push(token);
    }
  }
  return tokens;
}

function shingleSet(tokens, width) {
  const set = new Set();
  if (tokens.length < width) return set;
  for (let i = 0; i <= tokens.length - width; i++) {
    set.add(tokens.slice(i, i + width).join(' '));
  }
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 && b.size === 0) return 1;
  let intersection = 0;
  const smaller = a.size <= b.size ? a : b;
  const larger = a.size <= b.size ? b : a;
  for (const value of smaller) {
    if (larger.has(value)) intersection++;
  }
  return intersection / (a.size + b.size - intersection);
}

function jsSimilarity(rel) {
  const sourceText = readTextSafe(path.join(sourceDir, rel));
  const targetText = readTextSafe(path.join(targetDir, rel));
  const sourceTokens = tokenizeJs(sourceText);
  const targetTokens = tokenizeJs(targetText);
  const sourceTokenSet = new Set(sourceTokens);
  const targetTokenSet = new Set(targetTokens);
  const sourceShingles = shingleSet(sourceTokens, 5);
  const targetShingles = shingleSet(targetTokens, 5);
  return {
    path: rel,
    sourceBytes: Buffer.byteLength(sourceText),
    targetBytes: Buffer.byteLength(targetText),
    sourceTokens: sourceTokens.length,
    targetTokens: targetTokens.length,
    tokenSetJaccard: jaccard(sourceTokenSet, targetTokenSet),
    token5GramJaccard: jaccard(sourceShingles, targetShingles),
  };
}

function percent(value) {
  return `${(value * 100).toFixed(2)}%`;
}

function main() {
  if (!fs.existsSync(sourceDir)) throw new Error(`Missing source dir: ${sourceDir}`);
  if (!fs.existsSync(targetDir)) throw new Error(`Missing target dir: ${targetDir}`);

  const sourceFiles = walk(sourceDir).sort();
  const targetFiles = walk(targetDir).sort();
  const sourceSet = new Set(sourceFiles);
  const targetSet = new Set(targetFiles);
  const common = sourceFiles.filter((rel) => targetSet.has(rel));
  const sourceOnly = sourceFiles.filter((rel) => !targetSet.has(rel));
  const targetOnly = targetFiles.filter((rel) => !sourceSet.has(rel));

  let sourceBytes = 0;
  let targetBytes = 0;
  let commonSourceBytes = 0;
  let identicalFiles = 0;
  let identicalBytes = 0;
  const byExt = new Map();

  for (const rel of sourceFiles) {
    sourceBytes += fs.statSync(path.join(sourceDir, rel)).size;
  }
  for (const rel of targetFiles) {
    targetBytes += fs.statSync(path.join(targetDir, rel)).size;
  }
  for (const rel of common) {
    const source = fileInfo(sourceDir, rel);
    const target = fileInfo(targetDir, rel);
    commonSourceBytes += source.size;
    if (!byExt.has(source.ext)) {
      byExt.set(source.ext, { common: 0, identical: 0, sourceBytes: 0, identicalBytes: 0 });
    }
    const bucket = byExt.get(source.ext);
    bucket.common++;
    bucket.sourceBytes += source.size;
    if (source.hash === target.hash) {
      identicalFiles++;
      identicalBytes += source.size;
      bucket.identical++;
      bucket.identicalBytes += source.size;
    }
  }

  const jsCommon = common.filter((rel) => rel.endsWith('.js'));
  const jsResults = jsCommon.map(jsSimilarity);
  const mainJs = jsResults.find((item) => item.path === 'assets/main/index.js');
  const allJsWeight = jsResults.reduce((sum, item) => sum + item.sourceBytes, 0) || 1;
  const weightedTokenSet = jsResults.reduce((sum, item) => sum + item.tokenSetJaccard * item.sourceBytes, 0) / allJsWeight;
  const weightedToken5Gram = jsResults.reduce((sum, item) => sum + item.token5GramJaccard * item.sourceBytes, 0) / allJsWeight;

  const extSummary = Array.from(byExt.entries())
    .sort((a, b) => b[1].sourceBytes - a[1].sourceBytes)
    .map(([ext, data]) => ({
      ext: ext || '<none>',
      common: data.common,
      identical: data.identical,
      identicalFileRatio: percent(data.identical / data.common),
      identicalByteRatio: percent(data.identicalBytes / data.sourceBytes),
    }));

  const result = {
    sourceDir,
    targetDir,
    files: {
      source: sourceFiles.length,
      target: targetFiles.length,
      common: common.length,
      sourceOnly: sourceOnly.length,
      targetOnly: targetOnly.length,
      samePathRatioFromSource: percent(common.length / sourceFiles.length),
      identicalFiles,
      identicalFileRatioFromCommon: percent(identicalFiles / common.length),
      identicalByteRatioFromSource: percent(identicalBytes / sourceBytes),
    },
    bytes: {
      sourceBytes,
      targetBytes,
      targetVsSourceRatio: percent(targetBytes / sourceBytes),
    },
    js: {
      commonJsFiles: jsCommon.length,
      allJsWeightedTokenSetSimilarity: percent(weightedTokenSet),
      allJsWeightedToken5GramSimilarity: percent(weightedToken5Gram),
      mainIndex: mainJs ? {
        sourceBytes: mainJs.sourceBytes,
        targetBytes: mainJs.targetBytes,
        targetVsSourceRatio: percent(mainJs.targetBytes / mainJs.sourceBytes),
        tokenSetSimilarity: percent(mainJs.tokenSetJaccard),
        token5GramSimilarity: percent(mainJs.token5GramJaccard),
      } : null,
    },
    byExt: extSummary,
    sourceOnly: sourceOnly.slice(0, 20),
    targetOnly: targetOnly.slice(0, 20),
  };

  console.log(JSON.stringify(result, null, 2));
}

main();
