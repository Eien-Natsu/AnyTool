import './style.css';
import { configureEngine, convertFile } from '@hushvert/engine';
const base=import.meta.env.BASE_URL+'vendor/';
configureEngine({ffmpeg:{coreUrl:base+'ffmpeg/ffmpeg-core.js',wasmUrl:base+'ffmpeg/ffmpeg-core.wasm',classWorkerUrl:base+'ffmpeg/worker.js'},libarchiveWorkerUrl:base+'libarchive/worker-bundle.js',pdfjsWorkerUrl:base+'pdfjs/pdf.worker.min.mjs'});
const pairs=[];
function add(from,to,module){for(const a of from.split(' '))for(const b of to.split(' '))if(a!==b)pairs.push({from:a,to:b,module});}
add('png jpg webp avif jxl','png jpg webp avif jxl','images');
add('heic bmp tiff','png jpg','images');
add('svg','png jpg pdf','svg'); add('png jpg','ico','ico');
add('pdf','png jpg','pdf-render'); add('pdf','txt','txt'); add('txt','pdf','txt');
add('csv json xlsx','csv json xlsx','data'); add('json','yaml','data'); add('yaml','json','data');
add('tar tar.gz 7z','zip','archives'); add('docx','html','docx-preview');
add('mp3 wav m4a flac ogg','mp3 wav m4a flac ogg','audio-video');
add('3g2 3gp 3gpp avi dv flv m2ts m4v mkv mod mov mp4 mpeg mpg mts mxf ogv ts vob webm wmv aac ac3 aif aifc aiff amr au caf m4b oga opus voc weba wma','mp3 wav m4a flac ogg','audio-video');
add('3g2 3gp 3gpp avi dv flv m2ts m4v mkv mod mov mp4 mpeg mpg mts mxf ogv ts vob wmv','webm','audio-video');
const app=document.querySelector('#app');
app.innerHTML=`<main><header>anyconvert</header><section class="box"><div class="drop" id="drop"><input id="file" type="file" hidden><strong id="filename">拖放文件到这里</strong><p id="detail"></p><button id="pick" class="secondary">选择文件</button></div><div class="controls"><label>转换为<select id="target" disabled><option>选择格式</option></select></label><button id="convert" disabled>转换</button></div><p id="status" role="status" aria-live="polite"></p></section></main>`;
const input=document.querySelector('#file'), drop=document.querySelector('#drop'), target=document.querySelector('#target'), convert=document.querySelector('#convert'), status=document.querySelector('#status');let file, ext;
function choose(f){if(!f)return;file=f; const name=f.name.toLowerCase();ext=name.endsWith('.tar.gz')?'tar.gz':name.split('.').pop();if(ext==='jpeg')ext='jpg';if(ext==='tif')ext='tiff';if(ext==='yml')ext='yaml';const options=pairs.filter(p=>p.from===ext);document.querySelector('#filename').textContent=f.name;document.querySelector('#detail').textContent=`${(f.size/1024/1024).toFixed(2)} MB`;target.innerHTML=options.length?options.map(p=>`<option value="${p.to}">${p.to.toUpperCase()}</option>`).join(''):'<option>暂不支持此格式</option>';target.disabled=!options.length;convert.disabled=!options.length;status.textContent=options.length?'':'暂不支持这个输入格式。';}
document.querySelector('#pick').onclick=()=>input.click();input.onchange=()=>choose(input.files[0]);for(const e of ['dragenter','dragover'])drop.addEventListener(e,x=>{x.preventDefault();drop.classList.add('hover')});for(const e of ['dragleave','drop'])drop.addEventListener(e,x=>{x.preventDefault();drop.classList.remove('hover')});drop.ondrop=e=>choose(e.dataTransfer.files[0]);
convert.onclick=async()=>{const p=pairs.find(p=>p.from===ext&&p.to===target.value);if(!p)return;convert.disabled=true;target.disabled=true;status.textContent='正在转换，首次使用需要加载转换引擎…';try{const blob=await convertFile(file,p,n=>status.textContent=`正在转换 ${Math.round(n)}%`);const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;const suffix=p.module==='pdf-render'&&blob.type.includes('zip')?'zip':p.to;a.download=file.name.replace(/(\.tar\.gz|\.[^.]+)$/i,'')+'.'+suffix;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='转换完成，下载已开始。';}catch(e){status.textContent=`转换失败：${e.message || '请检查文件格式后重试。'}`;}finally{convert.disabled=false;target.disabled=false;}};
