import { defineConfig } from 'vite';
export default defineConfig({base: process.env.GITHUB_ACTIONS ? '/any-convert/' : '/', optimizeDeps:{exclude:['@hushvert/engine']},worker:{format:'es'}});
