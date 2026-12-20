import './style.css';
import hljs from 'highlight.js';
import 'highlight.js/styles/github.css';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import * as languages from 'linguist-languages';

const app=document.querySelector('#app');
app.innerHTML=`<main><header><a href="../">anytool</a><span>/</span> anyviewer</header><section class="workspace"><div id="drop" class="drop"><input id="file" type="file" hidden><strong id="filename">拖放文件到这里</strong><button id="pick">选择文件</button></div><div id="toolbar" hidden><select id="sheet" aria-label="工作表" hidden></select><select id="language" aria-label="语法高亮语言" hidden></select><button id="change">打开其他文件</button></div><p id="status" role="status" aria-live="polite"></p><div id="view"></div><section id="metadata" hidden><h2>元数据</h2><div id="metadata-content"></div></section></section></main>`;
const input=document.querySelector('#file'),drop=document.querySelector('#drop'),view=document.querySelector('#view'),status=document.querySelector('#status'),toolbar=document.querySelector('#toolbar'),sheet=document.querySelector('#sheet');let currentUrl,sequence=0;
const metadata=document.querySelector('#metadata'), metadataContent=document.querySelector('#metadata-content'), language=document.querySelector('#language');
language.add(new Option('纯文本',''));for(const lang of hljs.listLanguages().sort())language.add(new Option(lang,lang));
function reset(){if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null}view.replaceChildren();metadata.hidden=true;metadataContent.replaceChildren();sheet.hidden=true;sheet.replaceChildren();language.hidden=true;language.onchange=null;status.textContent='';}
function objectURL(file){currentUrl=URL.createObjectURL(file);return currentUrl}
function add(tag,attrs={}){const el=document.createElement(tag);Object.assign(el,attrs);view.append(el);return el}
function safeHTML(html){return DOMPurify.sanitize(html,{FORBID_TAGS:['style','iframe','form','img'],FORBID_ATTR:['style']});}
const aliases={js:'javascript',mjs:'javascript',cjs:'javascript',ts:'typescript',tsx:'typescript',jsx:'javascript',py:'python',rb:'ruby',sh:'bash',zsh:'bash',yml:'yaml',md:'markdown',rs:'rust',c:'c',h:'c',cc:'cpp',hpp:'cpp',cs:'csharp',kt:'kotlin',swift:'swift',go:'go',java:'java',php:'php',sql:'sql',json:'json',xml:'xml',html:'xml',css:'css',scss:'scss',toml:'ini',ini:'ini',dockerfile:'dockerfile',makefile:'makefile',vue:'xml'};
function languageFor(name,ext){
 if(aliases[ext]&&hljs.getLanguage(aliases[ext]))return aliases[ext];
 const matches=Object.values(languages).filter(lang=>(lang.filenames||[]).some(f=>f.toLowerCase()===name)||(lang.extensions||[]).some(e=>name.endsWith(e.toLowerCase())));
 for(const lang of matches){for(const candidate of [lang.name,...(lang.aliases||[]),lang.aceMode]){if(candidate&&hljs.getLanguage(candidate.toLowerCase()))return candidate.toLowerCase()}}
 return hljs.getLanguage(ext)?ext:null;
}
async function showMetadata(file,id,isImage){
 const sections=[];
 try {const [{default:MediaInfo},{default:wasmUrl}]=await Promise.all([import('mediainfo.js'),import('mediainfo.js/MediaInfoModule.wasm?url')]);const mi=await MediaInfo({format:'object',locateFile:()=>wasmUrl});let result;try{result=await mi.analyzeData(()=>file.size,async(size,offset)=>new Uint8Array(await file.slice(offset,offset+size).arrayBuffer()))}finally{mi.close()}sections.push(...(result.media?.track||[]).map(track=>[track['@type']||'Media',track]));}catch{}
 if(isImage){try{const {default:ExifReader}=await import('exifreader');const groups=await ExifReader.load(file,{expanded:true,async:true,includeUnknown:true});for(const [name,tags] of Object.entries(groups)){if((name==='pngText'||name==='pngFile')&&groups.png)continue;if(!tags||typeof tags!=='object')continue;const fields={};for(const [key,tag] of Object.entries(tags)){if(tag==null)continue;const value=tag.description??tag.value??tag;if(typeof value==='string'||typeof value==='number'||typeof value==='boolean')fields[key]=value;else if(Array.isArray(value))fields[key]=JSON.stringify(value)}if(Object.keys(fields).length)sections.push([name,fields])}}catch{}}
 if(id!==sequence)return;
 for(const [title,fields] of sections){const group=document.createElement('div');group.className='metadata-group';const h=document.createElement('h3');h.textContent=title;group.append(h);const dl=document.createElement('dl');for(const [key,value] of Object.entries(fields)){if(key==='@type'||value==null||typeof value==='object')continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=String(value);dl.append(dt,dd)}group.append(dl);metadataContent.append(group)}
 metadata.hidden=false;if(!sections.length)metadataContent.textContent='没有可读取的元数据。';
}
async function open(file){if(!file)return;const id=++sequence;reset();drop.hidden=true;toolbar.hidden=false;document.querySelector('#filename').textContent=file.name;status.textContent='正在打开…';const name=file.name.toLowerCase(),ext=name.split('.').pop();try{
 if(ext==='pdf'){add('iframe',{title:file.name,src:objectURL(file),className:'pdf'});}
 else if(['png','jpg','jpeg','gif','webp','avif','bmp','svg','heic','heif','tif','tiff'].includes(ext)){add('img',{alt:file.name,src:objectURL(file),className:'image'});showMetadata(file,id,true);}
 else if(['mp4','mov','mkv','avi','webm','ogv','mpeg','mpg','m4v','3gp','wmv','flv','mp3','wav','ogg','m4a','aac','flac','opus','wma','aiff'].includes(ext)){const media=add(['mp4','mov','mkv','avi','webm','ogv','mpeg','mpg','m4v','3gp','wmv','flv'].includes(ext)?'video':'audio',{controls:true,src:objectURL(file)});media.preload='metadata';showMetadata(file,id,false);}
 else if(ext==='zip'){const {ZipReader,BlobReader}=await import('@zip.js/zip.js');const reader=new ZipReader(new BlobReader(file));try{const entries=await reader.getEntries();if(id!==sequence)return;const list=add('ul',{className:'archive'});for(const entry of entries){const item=document.createElement('li');item.textContent=entry.filename;list.append(item)}}finally{await reader.close()}}
 else if(ext==='docx'){const {renderAsync}=await import('docx-preview');const bytes=await file.arrayBuffer();if(id!==sequence)return;await renderAsync(bytes,view,undefined,{inWrapper:true,breakPages:true});}
 else if(['xlsx','xls','xlsb','xlsm','ods','csv','tsv'].includes(ext)){const XLSX=await import('xlsx');const data=await file.arrayBuffer();if(id!==sequence)return;const book=XLSX.read(data,{type:'array'});for(const name of book.SheetNames){const option=document.createElement('option');option.value=name;option.textContent=name;sheet.append(option)}sheet.hidden=book.SheetNames.length<2;const render=()=>{view.replaceChildren();const rows=XLSX.utils.sheet_to_json(book.Sheets[sheet.value],{header:1,defval:'',raw:false});const table=add('table');for(const row of rows){const tr=table.insertRow();for(const value of row){const td=tr.insertCell();td.textContent=String(value)}}};sheet.onchange=render;render();}
 else if(['md','markdown'].includes(ext)){const text=await file.text();if(id!==sequence)return;const article=add('article',{className:'document'});article.innerHTML=safeHTML(marked.parse(text));article.querySelectorAll('pre code').forEach(el=>hljs.highlightElement(el));}
 else {const buffer=await file.arrayBuffer();if(id!==sequence)return;const bytes=new Uint8Array(buffer);if(bytes.subarray(0,8192).includes(0))throw Error('暂不支持此文件格式');const text=new TextDecoder().decode(bytes);const pre=add('pre',{className:'code'}),code=document.createElement('code');pre.append(code);const lang=languageFor(name,ext);language.hidden=false;language.value=lang?(hljs.listLanguages().find(id=>hljs.getLanguage(id)===hljs.getLanguage(lang))||''):'';const renderCode=()=>{const chosen=language.value;code.className=chosen?'hljs':'';if(chosen)code.innerHTML=hljs.highlight(text,{language:chosen,ignoreIllegals:true}).value;else code.textContent=text};language.onchange=renderCode;renderCode();}
 if(id===sequence)status.textContent='';
 }catch(error){if(id===sequence){view.replaceChildren();status.textContent=`无法打开：${error.message||'文件格式不受支持'}`;}}
}
document.querySelector('#pick').onclick=()=>input.click();document.querySelector('#change').onclick=()=>input.click();input.onchange=()=>{open(input.files[0]);input.value=''};for(const e of ['dragenter','dragover'])document.addEventListener(e,x=>{x.preventDefault();drop.classList.add('hover')});for(const e of ['dragleave','drop'])document.addEventListener(e,x=>{x.preventDefault();drop.classList.remove('hover')});document.addEventListener('drop',e=>open(e.dataTransfer.files[0]));
