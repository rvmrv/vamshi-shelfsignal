function remove(s,id){
 const at=s.rows.findIndex(r=>r.id===id);
 if(at<0)throw Error('Entry no longer available.');
 return 'Removed '+s.rows.splice(at,1)[0].name;
}
function label(v){if(!v.trim()||v.length>48)throw Error('Enter a valid label.');return v.trim()}
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
function num(x,min,max){const n=Number(x);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('Use a whole number from '+min+' to '+max+'.');return n}
export const initial=()=>({rows:[],next:1});
export function change(s,a,d,id){
 if(a==='Remove'){if(s.rows.find(x=>x.id===id)?.count)throw Error('Use remaining units first.');return remove(s,id)}
 const name=label(d.sku),n=num(d.qty,1,d.mode==='Set threshold'?999999:1999998);
 let r=s.rows.find(x=>same(x.name,name));
 if(!r){if(d.mode!=='Receive')throw Error('Receive this item first.');r={id:s.next++,name,count:0,min:5};s.rows.push(r)}
 if(d.mode==='Use'){if(n>r.count)throw Error('Insufficient stock.');r.count-=n}
 else if(d.mode==='Receive')r.count=num(r.count+n,1,999999999);
 else if(d.mode==='Set threshold')r.min=n;
 else throw Error('Unknown action.');
 return d.mode+' · '+n+' · '+name;
}
export function view(s){
 const low=s.rows.filter(r=>r.count<=r.min),need=r=>r.min*2-r.count;
 return {metrics:[['Items to reorder',low.length],['SKUs',s.rows.length],['Units to buy',low.reduce((n,r)=>n+need(r),0)]],rows:[...s.rows].sort((a,b)=>a.count/a.min-b.count/b.min).map(r=>[r.name,r.count+' units · threshold '+r.min,r.count<=r.min?'Buy '+need(r):'In stock',!r.count?'Remove':null,r.id,Math.min(100,50*r.count/r.min)]),help:'Sorted by coverage, lowest first. The bar shows stock against twice the threshold.'}
}
