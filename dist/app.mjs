import {initial,change,view} from './model.mjs';
const $=id=>document.getElementById(id), key=document.body.dataset.key+'-v1';
const read=()=>JSON.parse(localStorage.getItem(key))||initial();
const node=(type,s,cls='')=>{const e=document.createElement(type);e.textContent=s;e.className=cls;return e};
function msg(s,bad=false){$('status').className=bad?'bad':'';$('status').textContent=s}
const values=()=>Object.fromEntries(new FormData($('input')));
function render(){
 try{
 const state=read(),v=view(state,values(),Date.now());
 $('stats').replaceChildren(...v.metrics.map(([k,s])=>{const el=node('div','','stats');el.append(node('small',k),node('strong',s));return el}));
 $('items').replaceChildren(...v.rows.map(([title,desc,tag,action,id,pct])=>{
 const el=node('div','','item'),head=node('div','','line');
 head.append(node('b',title),node('span',tag,'tag'));el.append(head,node('p',desc));
 if(pct!=null){const bar=node('progress','');bar.max=100;bar.value=pct;bar.setAttribute('aria-label',title);el.append(bar)}
 if(action){const b=node('button',action,'secondary');b.onclick=()=>edit(action,id);el.append(b)}
 return el;
 }));
 if(!v.rows.length)$('items').textContent='No entries yet.';
 $('help').textContent=v.help;
 $('feed').replaceChildren(...(state.log||[]).slice(0,6).map(l=>node('li',l)));
 $('feed').hidden=!state.log?.length;
 }catch{msg('Unable to read this browser’s data. Check local storage or clear this tool.',true)}
}
async function edit(action,id){
 const data=values();
 try{
 if(!navigator.locks)throw Error('Use a current browser with Web Locks over HTTPS or localhost.');
 await navigator.locks.request(key,()=>{
 if(action==='clear'){localStorage.removeItem(key);msg('Workspace reset.');return}
 const state=read(),now=Date.now();
 const message=change(state,action,data,id,now);
 state.log=[new Date(now).toLocaleTimeString()+' · '+message,...(state.log||[])].slice(0,50);
 localStorage.setItem(key,JSON.stringify(state));msg(message);
 });
 render();
 }catch(e){msg(e.message,true)}
}
$('input').onsubmit=e=>{e.preventDefault();edit(e.submitter.value)};
$('input').oninput=render;
$('clear').onclick=()=>{if(confirm('Clear all saved entries for this tool in this browser and restore its starting state?'))edit('clear')};
$('print').onclick=()=>window.print();
window.addEventListener('storage',e=>{if(e.key===key){render();msg('Updated from another tab.')}});
window.addEventListener('pageshow',render);
render();
