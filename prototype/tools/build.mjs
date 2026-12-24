import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
mkdirSync('dist', { recursive: true });
await build({ entryPoints: { app: 'src/main.js', poster: 'src/poster.js' }, outdir: 'dist', bundle: true, minify: true,
  format: 'iife', target: ['es2020'], loader: { '.mind': 'binary' }, external: ['util', 'fs'], logLevel: 'warning' });
writeFileSync('dist/index.html', readFileSync('src/index.html', 'utf8').replace('TARGET_IMG', 'target.png'));
for (const f of ['poster.html', 'target.png', 'hunt-config.js']) cpSync('src/' + f, 'dist/' + f);
