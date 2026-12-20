import { mkdir, copyFile } from 'node:fs/promises';
const paths=['@ffmpeg/core/dist/esm/ffmpeg-core.js','@ffmpeg/core/dist/esm/ffmpeg-core.wasm','@ffmpeg/ffmpeg/dist/esm/worker.js','@ffmpeg/ffmpeg/dist/esm/const.js','@ffmpeg/ffmpeg/dist/esm/errors.js'];
await mkdir('public/vendor/ffmpeg',{recursive:true});
for(const path of paths) await copyFile(`../../node_modules/${path}`,`public/vendor/ffmpeg/${path.split('/').pop()}`);
