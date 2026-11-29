const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const metaPath = path.join(__dirname, 'src/meta.js');
const metaRaw = fs.readFileSync(metaPath, 'utf8');
const metaMatch = metaRaw.match(/export const meta = `([\s\S]*?)`;/);
if (!metaMatch) throw new Error('无法从 src/meta.js 提取 UserScript 头');
const metaHeader = metaMatch[1].trim();

const result = esbuild.buildSync({
    entryPoints: [path.join(__dirname, 'src/main.js')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2017'],
    write: false,
    external: ['GM_addStyle', 'GM_openInTab'],
    minify: false,
});

const bundledCode = result.outputFiles[0].text;
const finalCode = `${metaHeader}\n\n${bundledCode}`;

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist/na-marsoj.user.js'), finalCode);

console.log('打包完成 → dist/na-marsoj.user.js');