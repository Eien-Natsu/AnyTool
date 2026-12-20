import { mkdir, copyFile } from 'node:fs/promises';
const groups = {
  ffmpeg: ['@ffmpeg/core/dist/esm/ffmpeg-core.js','@ffmpeg/core/dist/esm/ffmpeg-core.wasm','@ffmpeg/ffmpeg/dist/esm/worker.js','@ffmpeg/ffmpeg/dist/esm/const.js','@ffmpeg/ffmpeg/dist/esm/errors.js'],
  libarchive: ['libarchive.js/dist/worker-bundle.js','libarchive.js/dist/libarchive.wasm'],
  pdfjs: ['pdfjs-dist/build/pdf.worker.min.mjs']
};
for (const [dir, paths] of Object.entries(groups)) { await mkdir(`public/vendor/${dir}`, {recursive:true}); for (const path of paths) await copyFile(`../../node_modules/${path}`, `public/vendor/${dir}/${path.split('/').pop()}`); }
