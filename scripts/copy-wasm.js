// Serves the tracking engine from this site instead of a third-party CDN.
import { cpSync, mkdirSync, readdirSync } from 'node:fs';

const from = 'node_modules/@mediapipe/tasks-vision/wasm';
mkdirSync('public/wasm', { recursive: true });
for (const file of readdirSync(from)) {
  if (file.startsWith('vision_')) cpSync(`${from}/${file}`, `public/wasm/${file}`);
}
