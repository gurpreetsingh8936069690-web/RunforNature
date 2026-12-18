import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');

const entries = ['index.html', 'styles.css', 'script.js', 'assets'];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const entry of entries) {
  const src = path.join(projectRoot, entry);
  const dest = path.join(distDir, entry);
  if (!fs.existsSync(src)) {
    console.error(`Missing required file or directory: ${entry}`);
    process.exit(1);
  }
  fs.cpSync(src, dest, { recursive: true });
}

console.log(`Build complete -> ${distDir}`);
