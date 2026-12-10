import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const standaloneDir = path.join(root, '.next', 'standalone');

if (!fs.existsSync(standaloneDir)) {
  console.error('[prepare-standalone] .next/standalone not found. Run `next build` first.');
  process.exit(1);
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true, force: true });
}

copyDir(path.join(root, '.next', 'static'), path.join(standaloneDir, '.next', 'static'));
copyDir(path.join(root, 'public'), path.join(standaloneDir, 'public'));
copyDir(
  path.join(root, 'src', 'assets', 'fonts'),
  path.join(standaloneDir, 'src', 'assets', 'fonts')
);
copyDir(path.join(root, 'mcp'), path.join(standaloneDir, 'mcp'));

console.log(
  '[prepare-standalone] Synced .next/static, public, src/assets/fonts, and mcp into .next/standalone'
);
