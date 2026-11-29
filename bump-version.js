const fs = require('fs');
const path = require('path');

const newVersion = process.argv[2];
if (!newVersion) {
  console.error('❌ 请提供新版本号，例如：node bump-version.js 2.9.59');
  process.exit(1);
}

const pkgPath = path.join(__dirname, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.version = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log(`package.json → ${newVersion}`);

const metaPath = path.join(__dirname, 'src/meta.js');
let meta = fs.readFileSync(metaPath, 'utf8');
meta = meta.replace(/(\/\/ @version\s+)([\d.]+)/, (_, p1) => p1 + newVersion);
fs.writeFileSync(metaPath, meta);
console.log(`src/meta.js → @version ${newVersion}`);

const commonPath = path.join(__dirname, 'src/common.js');
let common = fs.readFileSync(commonPath, 'utf8');
common = common.replace(
  /(export\s+(?:const|let|var)\s+CUR_VER\s*=\s*['"])([^'"]*)(['"])/,
  (_, p1, __, p3) => p1 + newVersion + p3
);
fs.writeFileSync(commonPath, common);
console.log(`src/common.js → CUR_VER = '${newVersion}'`);

console.log(`\n所有版本号已同步为 ${newVersion}`);