import { copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

copyFileSync(resolve(root, 'src/main.buggy.jsx'), resolve(root, 'src/main.jsx'));

console.log('已重置：src/main.jsx 恢复到预埋 bug 版本。');
