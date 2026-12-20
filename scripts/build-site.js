import { cp, mkdir, rm } from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
await cp('site/index.html','dist/index.html');
for(const app of ['convert','viewer','editor']) await cp(`apps/${app}/dist`,`dist/${app}`,{recursive:true});
