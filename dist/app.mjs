import {initial,change,view} from './model.mjs';
const $=id=>document.getElementById(id), key=document.body.dataset.key+'-v1';
const sharedStore='workspace-seat-v1', api='https://vamshi-quotescale.vercel.app/api/team';
const invite=location.hash.startsWith('#join=')?location.hash.slice(6):'';
let seat=invite||(location.hash==='#display'?'':sessionStorage.getItem(sharedStore)),team=null,writing=false,refreshing=false,epoch=0;
if(invite)history.replaceState(null,'','/');
function copyLink(t){
 const url=location.origin+'/#join='+t;
 navigator.clipboard.writeText(url).then(()=>{$('teamStatus').textContent='Private link copied. Keep it safe.'}).catch(()=>prompt('Private link',url));
}
function mode(){
 const inTeam=!!seat,owner=team?.role==='Owner',viewOnly=team?.role==='Viewer';
 $('share').hidden=inTeam;$('clear').hidden=inTeam;
 $('local').hidden=!inTeam;$('seat').hidden=!inTeam;
 $('owner').hidden=!owner;$('input').hidden=viewOnly;
 $('open').hidden=inTeam;$('download').disabled=inTeam&&!team;
 document.body.classList.toggle('viewer',!!viewOnly);
 $('scope').textContent=inTeam?(team?team.role+' / '+team.code.toUpperCase():'Connecting'):'Local workspace';
 $('teamStatus').textContent=inTeam?'Shared for 24 hours · Only invite people you trust.':'Your local data stays here. Sharing starts a new empty workspace.';
 if(inTeam&&team)$('teamStatus').textContent='Shared until '+new Date(team.expires).toLocaleString()+' · Anyone with a seat link can use that role.';
 if(inTeam&&!team)$('input').inert=true;
}
async function remote(action='view',extra={}){
 if(writing||(refreshing&&action==='view'))return;
 const isWrite=action!=='view';
 if(isWrite){writing=true;epoch++;$('input').inert=true;$('share').disabled=true}
 else refreshing=true;
 const version=epoch;
 try{
 const r=await fetch(api,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json',...(seat?{Authorization:'Bearer '+seat}:{})},body:JSON.stringify({action,nonce:crypto.randomUUID(),...extra}),signal:AbortSignal.timeout(15000)});
 const s=await r.json();
 if(version!==epoch)return;
 if([401,403,410].includes(r.status)&&action!=='create'){
 sessionStorage.removeItem(sharedStore);team=null;seat='';epoch++;
 $('input').reset();mode();render();$('teamStatus').textContent=(s.error||'Access ended.')+' Back in local mode.';return;
 }
 if(!r.ok)throw Error(s.error||'Unable to save.');
 if(s.ended){sessionStorage.removeItem(sharedStore);location.replace('/');return}
 if(s.key){seat=s.key;delete s.key;sessionStorage.setItem(sharedStore,seat);$('input').reset()}
 sessionStorage.setItem(sharedStore,seat);
 const changed=team?.revision!==s.revision;
 team=s;mode();
 if(changed||isWrite)render();
 if(isWrite)msg(s.message||'Shared workspace created.');
 $('sync').textContent='Synced '+new Date().toLocaleTimeString();
 }catch(e){$('sync').textContent=e.message;msg(e.message,true)}
 finally{if(isWrite){writing=false;$('share').disabled=false}else refreshing=false;$('input').inert=!!seat&&!team}
}
$('share').onclick=()=>remote('create');
$('seat').onclick=()=>copyLink(seat);
$('editor').onclick=()=>copyLink(team.invites.Editor);
$('viewer').onclick=()=>copyLink(team.invites.Viewer);
$('rotate').onclick=()=>{if(confirm('Revoke all existing editor and viewer links?'))remote('rotate')};
$('end').onclick=()=>{if(confirm('Disable this workspace for everyone? Export your report first.'))remote('close')};
$('local').onclick=()=>{if(confirm('Have you saved your own link? This tab will return to local mode.')){sessionStorage.removeItem(sharedStore);location.replace('/')}};
setInterval(()=>{if(seat&&!document.hidden)remote()},5000);
document.addEventListener('visibilitychange',()=>{if(seat&&!document.hidden)remote()});
mode();if(seat)remote();

const read=()=>seat?(team?.state||initial()):JSON.parse(localStorage.getItem(key))||initial();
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
 if(action&&team?.role!=='Viewer'){const b=node('button',action,'secondary');b.onclick=()=>edit(action,id);el.append(b)}
 return el;
 }));
 if(!v.rows.length)$('items').textContent='No entries yet.';
 $('help').textContent=v.help;
 insight(state,v);if(team?.role==='Viewer')$('insight').inert=true;else $('insight').inert=false;
 $('feed').replaceChildren(...(state.log||[]).slice(0,6).map(l=>node('li',l)));
 $('feed').hidden=!state.log?.length;
 }catch{msg('Unable to read this browser’s data. Check local storage or clear this tool.',true)}
}
async function edit(action,id){
 const data=values();
 if(seat){if(team&&team.role!=='Viewer')await remote('edit',{task:action,data,rowId:id,revision:team.revision});return}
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
window.addEventListener('storage',e=>{if(!seat&&e.key===key){render();msg('Updated from another tab.')}});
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
