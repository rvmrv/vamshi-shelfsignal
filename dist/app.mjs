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
 insight(state,v);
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

function download(data){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,(_,v)=>typeof v==='bigint'?String(v):v,2)],{type:'application/json'}));
 a.href=url;a.download='vamshi-shelfsignal-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('download').onclick=()=>download({project:'ShelfSignal',saved:read(),report:view(read(),values(),Date.now())});
function insight(s,v){
 const box=$('insight');box.replaceChildren();
 const low=s.rows.filter(r=>r.count<=r.min);
 box.append(node('b','Reorder list'));
 if(!low.length)box.append(node('p','No items below or at threshold.'));
 for(const r of low){
 const b=node('button',r.name+' · Prepare receipt for '+(2*r.min-r.count),'secondary');
 b.onclick=()=>{const f=$('input').elements;f.sku.value=r.name;f.qty.value=2*r.min-r.count;f.mode.value='Receive';f.qty.focus();msg('Confirm the quantity after delivery.')};box.append(b)
 }
}
render();
