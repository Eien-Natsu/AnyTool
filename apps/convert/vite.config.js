import { defineConfig } from 'vite';
export default defineConfig({base: process.env.GITHUB_ACTIONS ? '/AnyTool/convert/' : '/', optimizeDeps:{exclude:['@hushvert/engine']},worker:{format:'es'}});
