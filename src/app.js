import * as DB from 'store';
import {GUIDE,PROMPTS} from './guide.js';
import {ART,FONTS} from './assets.js';


/* ---------- Constants ---------- */
const TYPES={
  oil:{label:'Perfume oil',unit:'kg'}, ethanol:{label:'Ethanol',unit:'litre'}, bottle:{label:'Empty bottle',unit:'pcs'},
  cap:{label:'Cap',unit:'pcs'}, box:{label:'Packing box',unit:'pcs'}, sticker:{label:'Sticker',unit:'pcs'},
  finished:{label:'Ready perfume',unit:'pcs'}, attar:{label:'Attar',unit:'pcs'}, other:{label:'Other',unit:'pcs'}
};
const SALE={wholesale:'Wholesale',retail:'Retail'};
const GRAMS=[10,25,50,100,500,1000];
const SIZES=[50,100];
const HAND_PRICED=['bottle','cap','box','sticker','other'];
const forSale=(p,s)=>s==='retail'?!['oil','ethanol'].includes(p.type):!['finished','attar'].includes(p.type);
const UNITS=['kg','litre','pcs'];
const GENDERS=['Men','Women','Unisex'];
const STATUSES=['pending','confirmed','packed','dispatched','delivered'];
const SL={pending:'Pending',confirmed:'Confirmed',packed:'Packed',dispatched:'Dispatched',delivered:'Delivered',cancelled:'Cancelled'};
const PL={paid:'Paid',partial:'Part paid',unpaid:'Unpaid',void:'Void'};
const METHODS=['Cash','Bank transfer','JazzCash','Easypaisa','Cheque','Other'];
const EXP_CATS=['Raw material purchase','Packaging','Courier and delivery','Rent','Salaries','Utilities','Marketing','Other'];
const HM=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Shaban','Ramadan','Shawwal','Dhul Qadah','Dhul Hijjah'];
const PERIODS=[['today','Today'],['week','This week'],['month','This month'],['lastmonth','Last month'],['year','This year'],['all','All time'],['custom','Custom']];
const NAV=[['dashboard','Dashboard','home'],['catalog','Catalog','bottle'],['neworder','New order','cart'],['prices','Price list','book'],['orders','Orders','receipt'],['clients','Clients','users'],['ledger','Ledger','book'],['reports','Reports','bars'],['settings','Settings','sliders'],['guide','Guide','help']];
const TABS=['dashboard','catalog','neworder','orders'];
const ICONS={
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  bottle:'<path d="M9.5 2.5h5v3l2.5 2.5v12.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8l2.5-2.5z"/><path d="M7 12h10"/>',
  cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M2.5 4h2.3l2.4 11.2h11.1L20.5 7.5H6"/>',
  receipt:'<path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3 2.5 3.5 5.2"/>',
  book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7h6"/>',
  bars:'<path d="M4 20V11M10 20V4M16 20v-7M2 20.5h20"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9.3a2.8 2.8 0 1 1 4 2.6c-.9.4-1.3 1-1.3 2M12 17v.2"/>',
  sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};
const ico=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- Helpers ---------- */
const $=s=>document.querySelector(s);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(String(v??'').replace(/,/g,''));return isFinite(n)?n:0};
const r0=n=>Math.round(n);
const money=n=>(n<0?'-':'')+'Rs '+Math.abs(Math.round(n)).toLocaleString('en-US');
const r3=n=>Math.round(n*1000)/1000;
const rate=n=>'Rs '+r3(num(n)).toLocaleString('en-US',{maximumFractionDigits:3});
const fq=(q,u)=>u==='pcs'?Math.round(q).toLocaleString('en-US'):(+(+q).toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3});
const qtyU=(q,u)=>fq(q,u)+' '+u;
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const pYmd=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const fDate=s=>s?pYmd(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
function hijri(s){
  try{
    const d=pYmd(s); d.setDate(d.getDate()+(parseInt(S.settings.hijriOffset,10)||0));
    const parts=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d);
    const g=t=>parseInt((parts.find(x=>x.type===t)||{}).value,10);
    const m=g('month'); if(!m) return '';
    return g('day')+' '+HM[m-1]+' '+g('year')+' AH';
  }catch(e){return ''}
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),2600)}

/* ---------- Data ---------- */
const S={v:1,settings:{},products:[],clients:[],orders:[],payments:[],expenses:[],moves:[]};
let READY=false, DIRTY=false, BUSY=false;
function save(){DB.push(S).catch(e=>{console.error(e);toast(e.code==='permission-denied'?'Not saved. This account has no access.':'Not saved. Check the internet and try again.')})}

const client=id=>S.clients.find(c=>c.id===id);
const product=id=>S.products.find(p=>p.id===id);
const orderById=id=>S.orders.find(o=>o.id===id);
const live=()=>S.orders.filter(o=>o.status!=='cancelled');
const stockState=p=>p.stock==null?'na':p.stock<=0?'out':(p.stock<=num(p.reorder)?'low':'ok');
const needsStock=p=>['low','out'].includes(stockState(p));
const stockLabel={ok:'In stock',low:'Low',out:'Out'};
const orderPaid=o=>S.payments.filter(p=>p.orderId===o.id).reduce((a,p)=>a+p.amount,0);
function payState(o){if(o.status==='cancelled')return 'void';const p=orderPaid(o);if(p<=0)return 'unpaid';if(p>=o.total)return 'paid';return 'partial'}
function clientBalance(cid){
  const billed=S.orders.filter(o=>o.clientId===cid&&o.status!=='cancelled').reduce((a,o)=>a+o.total,0);
  const paid=S.payments.filter(p=>p.clientId===cid).reduce((a,p)=>a+p.amount,0);
  return billed-paid;
}
function calc(items,discount,delivery){
  const subtotal=items.reduce((a,i)=>a+r0(num(i.qty)*num(i.price)),0);
  const disc=Math.min(Math.max(0,r0(num(discount))),subtotal);
  const taxRate=S.settings.taxOn?num(S.settings.taxRate):0;
  const tax=r0((subtotal-disc)*taxRate/100);
  const del=Math.max(0,r0(num(delivery)));
  return {subtotal,discount:disc,taxRate,taxName:S.settings.taxName||'Tax',tax,delivery:del,total:subtotal-disc+tax+del};
}
function periodRange(k,from,to){
  const t=new Date(), T=ymd(t);
  if(k==='today')return [T,T];
  if(k==='week'){const d=new Date(t);const dow=(d.getDay()+6)%7;d.setDate(d.getDate()-dow);return [ymd(d),T]}
  if(k==='month')return [T.slice(0,8)+'01',T];
  if(k==='lastmonth'){const a=new Date(t.getFullYear(),t.getMonth()-1,1),b=new Date(t.getFullYear(),t.getMonth(),0);return [ymd(a),ymd(b)]}
  if(k==='year')return [T.slice(0,4)+'-01-01',T];
  if(k==='custom')return [from||'0000-01-01',to||'9999-12-31'];
  return ['0000-01-01','9999-12-31'];
}
const inR=(d,[a,b])=>d>=a&&d<=b;

/* ---------- Downloads capability ---------- */
async function saveFile(filename,data){
  const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);toast('Saved '+filename);return true;
}
function csv(rows){return '\uFEFF'+rows.map(r=>r.map(v=>{const s=String(v??'');return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(',')).join('\r\n')}

/* ---------- UI state ---------- */
const UI={view:'dashboard',pr:{tab:'oil',q:''},cat:{q:'',type:'',gender:'',stock:''},ord:{q:'',status:'',pay:''},cli:{q:''},led:{period:'month',from:'',to:''},rep:{period:'month',from:'',to:''}};
let D=newDraft();
function newDraft(){return {sale:'wholesale',clientId:'walkin',picking:false,cq:'',walkName:'',walkPhone:'',items:[],date:today(),delivery:'',courier:'',discount:'',status:'pending',payNow:'',payMethod:'Cash',notes:''}}

function applyTheme(){const t=localStorage.getItem('hoc-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme}

/* ---------- Render ---------- */
function render(){
  if(!READY)return;DIRTY=false;
  const v=UI.view;
  $('#rail-nav').innerHTML=NAV.map(([k,l,i])=>`<button type="button" class="nav ${k===v?'on':''}" data-act="go" data-v="${k}" ${k===v?'aria-current="page"':''}>${ico(i)}<span>${l}</span></button>`).join('');
  $('#tabbar').innerHTML=TABS.map(k=>{const n=NAV.find(x=>x[0]===k);return `<button type="button" class="${k===v?'on':''}" data-act="go" data-v="${k}">${ico(n[2])}<span>${n[1]}</span></button>`}).join('')
    +`<button type="button" class="${TABS.includes(v)?'':'on'}" data-act="more">${ico('more')}<span>More</span></button>`;
  $('#title').textContent=NAV.find(n=>n[0]===v)[1];
  $('#top-actions').innerHTML=topActions(v);
  $('#view').innerHTML=VIEWS[v]();
}
function topActions(v){
  if(v==='dashboard'||v==='orders')return `<button type="button" class="btn primary" data-act="go" data-v="neworder">New order</button>`;
  if(v==='catalog')return `<button type="button" class="btn primary" data-act="product-form">Add product</button>`;
  if(v==='prices')return `<label class="btn">Update from file<input type="file" id="price-file" accept=".json,application/json" class="file-hide"></label>`;
  if(v==='clients')return `<button type="button" class="btn primary" data-act="client-form">Add client</button>`;
  if(v==='ledger')return `<button type="button" class="btn primary" data-act="expense-form">Add expense</button>`;
  if(v==='neworder')return D.items.length?`<button type="button" class="btn" data-act="clear-draft">Clear</button>`:'';
  return '';
}
const chip=(cls,label)=>`<span class="chip ${cls}">${esc(label)}</span>`;
const stockTag=p=>{const s=stockState(p);if(s==='na')return '<span class="t-sub">Stock not set</span>';return `<span class="stock ${s}"><i></i>${qtyU(p.stock,p.unit)}<span class="hide-sm">&nbsp;${s==='ok'?'':stockLabel[s]}</span></span>`};
const segBtns=(key,cur,act)=>`<div class="seg" role="group">${PERIODS.map(([k,l])=>`<button type="button" class="${k===cur?'on':''}" data-act="${act}" data-p="${k}">${l}</button>`).join('')}</div>`;

const VIEWS={};

/* Dashboard */
VIEWS.dashboard=function(){
  const T=today(), L=live(), sum=a=>a.reduce((x,o)=>x+o.total,0);
  const todaySales=sum(L.filter(o=>o.date===T));
  const [ms]=periodRange('month'); const monthL=L.filter(o=>o.date>=ms);
  const recv=S.clients.reduce((a,c)=>a+Math.max(0,clientBalance(c.id)),0);
  const owing=S.clients.filter(c=>clientBalance(c.id)>0).length;
  const lows=S.products.filter(p=>p.active!==false&&needsStock(p));
  const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=ymd(d);days.push({k,v:sum(L.filter(o=>o.date===k)),lab:d.getDate()})}
  const max=Math.max(1,...days.map(d=>d.v));
  const recent=[...S.orders].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,6);
  const counts=STATUSES.map(s=>[s,S.orders.filter(o=>o.status===s).length]);
  return `
  <div class="stats">
    <div class="stat"><div class="k">Sales today</div><div class="v">${money(todaySales)}</div><div class="h">${L.filter(o=>o.date===T).length} orders</div></div>
    <div class="stat"><div class="k">Sales this month</div><div class="v">${money(sum(monthL))}</div><div class="h">${monthL.length} orders</div></div>
    <div class="stat"><div class="k">To be collected</div><div class="v">${money(recv)}</div><div class="h">${owing} client${owing===1?'':'s'} owe a balance</div></div>
    <div class="stat"><div class="k">Stock to reorder</div><div class="v">${lows.length}</div><div class="h">${lows.filter(p=>stockState(p)==='out').length} out of stock</div></div>
  </div>
  <div class="dash">
    <div class="stack">
      <section class="panel"><div class="panel-head"><h2>Last 14 days</h2><span class="muted small">Invoiced sales</span></div>
        <div class="chart" role="img" aria-label="Daily sales for the last 14 days">${days.map((d,i)=>`<div class="bar ${i===13?'today':''}" title="${fDate(d.k)}: ${money(d.v)}"><b style="height:${Math.max(1,d.v/max*100)}%"></b><span>${d.lab}</span></div>`).join('')}</div>
      </section>
      <section class="panel"><div class="panel-head"><h2>Recent orders</h2><button type="button" class="btn ghost sm" data-act="go" data-v="orders">All orders</button></div>
        ${recent.length?recent.map(o=>`<div class="list-row click" data-act="open-order" data-id="${o.id}" style="cursor:pointer"><div><div class="t-name">${esc(o.no)} <span class="muted">${esc(o.clientName)}</span></div><div class="t-sub">${fDate(o.date)}</div></div><div style="text-align:right">${money(o.total)}<div>${chip(o.status,SL[o.status])}</div></div></div>`).join('')
        :`<div class="empty"><strong>No orders yet</strong>Create the first order and it will show up here.<div style="margin-top:12px"><button type="button" class="btn primary" data-act="go" data-v="neworder">New order</button></div></div>`}
      </section>
    </div>
    <div class="stack">
      <section class="panel"><div class="panel-head"><h2>Order pipeline</h2></div>
        <div class="pipe">${counts.map(([s,n])=>`<div><b>${n}</b><span>${SL[s]}</span></div>`).join('')}</div>
      </section>
      <section class="panel"><div class="panel-head"><h2>Stock to reorder</h2><button type="button" class="btn ghost sm" data-act="cat-low">View in catalog</button></div>
        ${lows.length?lows.slice(0,8).map(p=>`<div class="list-row"><div><div class="t-name">${esc(p.name)}</div><div class="t-sub">${TYPES[p.type].label}</div></div>${stockTag(p)}</div>`).join(''):`<div class="empty">Everything is above its reorder level.</div>`}
      </section>
    </div>
  </div>`;
};

/* Catalog */
function catFiltered(){
  const f=UI.cat, words=f.q.toLowerCase().split(/\s+/).filter(Boolean);
  return S.products.filter(p=>{
    if(p.active===false)return false;
    if(f.type&&p.type!==f.type)return false;
    if(f.gender&&p.gender!==f.gender)return false;
    if(f.stock&&stockState(p)!==f.stock&&!(f.stock==='reorder'&&needsStock(p)))return false;
    if(words.length){const h=[p.name,p.brand,p.sku,p.category,p.aliases,p.country,TYPES[p.type].label].join(' ').toLowerCase();if(!words.every(w=>h.includes(w)))return false}
    return true;
  }).sort((a,b)=>a.name.localeCompare(b.name));
}
function catList(){
  const rows=catFiltered();
  if(!rows.length)return `<div class="table-wrap"><div class="empty"><strong>No products match</strong>Change the search or filters, or add a product.</div></div>`;
  return `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Type</th><th class="hide-sm">For</th><th class="num">Price</th><th>Stock</th><th></th></tr></thead><tbody>
  ${rows.map(p=>`<tr class="click" data-act="product-form" data-id="${p.id}"><td><div class="t-name">${esc(p.name)}</div><div class="t-sub">${esc([p.brand,p.sku].filter(Boolean).join(', '))}</div></td>
  <td>${TYPES[p.type].label}</td><td class="hide-sm">${esc(p.gender||'')}</td><td class="num">${p.price?`${money(p.price)}<div class="t-sub">per ${p.unit}${p.type==='oil'?', '+rate(p.price/1000)+' per g':''}</div>`:'<span class="t-sub">Typed on bill</span>'}</td><td>${stockTag(p)}</td>
  <td class="num"><button type="button" class="btn sm" data-act="stock-form" data-id="${p.id}">Adjust stock</button></td></tr>`).join('')}
  </tbody></table></div><p class="muted small">${rows.length} of ${S.products.filter(p=>p.active!==false).length} products</p>`;
}
VIEWS.catalog=function(){
  const f=UI.cat;
  return `<div class="toolbar">
    <input class="input grow" type="search" placeholder="Search name, brand, SKU or scent" value="${esc(f.q)}" data-in="cat-q" aria-label="Search products">
    <select class="input" data-ch="cat-f" data-k="type" aria-label="Type"><option value="">All types</option>${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${f.type===k?'selected':''}>${t.label}</option>`).join('')}</select>
    <select class="input" data-ch="cat-f" data-k="gender" aria-label="For"><option value="">Men, women, unisex</option>${GENDERS.map(g=>`<option ${f.gender===g?'selected':''}>${g}</option>`).join('')}</select>
    <select class="input" data-ch="cat-f" data-k="stock" aria-label="Stock"><option value="">Any stock</option><option value="ok" ${f.stock==='ok'?'selected':''}>In stock</option><option value="reorder" ${f.stock==='reorder'?'selected':''}>Low or out</option><option value="out" ${f.stock==='out'?'selected':''}>Out of stock</option></select>
  </div><div id="cat-list">${catList()}</div>`;
};

/* Price list */
/* A perfume is one product per size, named "Moonlit 50 ml". */
const sizeOf=p=>{const m=p.name.match(/^(.*\S)\s+(\d+(?:\.\d+)?)\s*ml$/i);return m?{name:m[1],size:+m[2]}:null};
const perfumeNamed=(name,size,any)=>{const n=name.toLowerCase(), hit=p=>{if(p.type!=='finished')return false;const z=sizeOf(p);return !!z&&z.size===size&&z.name.toLowerCase()===n};
  return S.products.find(p=>p.active!==false&&hit(p))||(any?S.products.find(hit):undefined)};
function setPerfume(name,size,price){
  const x=perfumeNamed(name,size,true);if(x){x.price=price;x.active=true;return}
  const id='perf-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+size;
  S.products.push({id:product(id)?uid():id,active:true,type:'finished',name:`${name} ${size} ml`,brand:'House of Cherie',unit:'pcs',price,cost:0,stock:null,reorder:0,sku:'',category:'',gender:'',country:'',aliases:'',notes:'',size,createdAt:new Date().toISOString()});
}
/* What a price file would change. With replace, oils and 50/100 ml perfumes missing from the file leave the list (past invoices keep them). */
function pricePlan(d){
  const good=(x,k)=>x&&typeof x.name==='string'&&x.name.trim()&&x.name.length<=80&&Number.isFinite(x.price)&&x.price>0&&(k!=='perfumes'||SIZES.includes(x.size));
  if(!d||d.type!=='hoc-price-update'||!['oils','perfumes'].every(k=>Array.isArray(d[k])&&d[k].every(x=>good(x,k))))throw new Error('This is not a price update file.');
  if(d.oils.length+d.perfumes.length>450)throw new Error('This file is too large.');
  const out=[], keep=new Set();let same=0;
  d.oils.forEach(o=>{const n=o.name.trim(), p=S.products.find(x=>x.active!==false&&x.type==='oil'&&x.name.toLowerCase()===n.toLowerCase());
    if(p)keep.add(p.id);
    if(p&&p.price===o.price)same++;
    else out.push({kind:'Oil',name:n,old:p?p.price:null,price:o.price,go:()=>{if(p)p.price=o.price;else S.products.push({id:uid(),active:true,type:'oil',name:n,brand:String(o.brand||''),unit:'kg',price:o.price,cost:0,stock:null,reorder:0,sku:'',category:'',gender:'',country:'',aliases:'',notes:'',createdAt:new Date().toISOString()})}})});
  d.perfumes.forEach(o=>{const n=o.name.trim(), p=perfumeNamed(n,o.size), was=!p&&typeof o.was==='string'&&perfumeNamed(o.was,o.size);
    if(p)keep.add(p.id);if(was)keep.add(was.id);
    if(p&&p.price===o.price)same++;
    else if(was)out.push({kind:o.size+' ml',name:o.was+' → '+n,old:was.price,price:o.price,go:()=>{was.name=`${n} ${o.size} ml`;was.price=o.price}});
    else out.push({kind:o.size+' ml',name:n,old:p?p.price:null,price:o.price,go:()=>setPerfume(n,o.size,o.price)})});
  if(d.replace===true)S.products.forEach(p=>{const z=p.type==='finished'&&sizeOf(p);
    if(p.active!==false&&!keep.has(p.id)&&(p.type==='oil'||(z&&SIZES.includes(z.size))))out.push({kind:p.type==='oil'?'Oil':z.size+' ml',name:z?z.name:p.name,old:p.price,price:null,go:()=>{p.active=false}})});
  return {out,same};
}
let PRICE_FILE=null;
function pricePreview(){
  const {out,same}=pricePlan(PRICE_FILE), add=out.filter(x=>x.old===null).length, gone=out.filter(x=>x.price===null).length;
  modal('Update prices from file',`<p style="margin-top:0"><strong>${add} new</strong>, <strong>${out.length-add-gone} changed</strong>, <strong>${gone} removed</strong>, ${same} already correct. Old invoices stay the same.</p>
  ${out.length?`<div class="table-wrap"><table><thead><tr><th>Name</th><th>Type</th><th class="num">Now</th><th class="num">New</th></tr></thead><tbody>${out.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.kind}</td><td class="num">${x.old===null?'<span class="muted">Not listed</span>':money(x.old)}</td><td class="num">${x.price===null?'<span class="warn-txt">Remove</span>':money(x.price)}</td></tr>`).join('')}</tbody></table></div>`:''}`,
  `<button type="button" class="btn" data-act="close">Cancel</button>${out.length?`<button type="button" class="btn primary" data-act="apply-prices">Save ${out.length} changes</button>`:''}`,true);
}
function priceRows(){
  const f=UI.pr, w=f.q.toLowerCase().split(/\s+/).filter(Boolean);
  let list;
  if(f.tab==='oil')list=S.products.filter(p=>p.active!==false&&p.type==='oil');
  else{const by=new Map();S.products.forEach(p=>{const z=p.active!==false&&p.type==='finished'&&sizeOf(p);if(z&&SIZES.includes(z.size)&&!by.has(z.name.toLowerCase()))by.set(z.name.toLowerCase(),{name:z.name,brand:p.brand})});list=[...by.values()]}
  list=list.filter(p=>w.every(x=>(p.name+' '+p.brand).toLowerCase().includes(x))).sort((a,b)=>a.name.localeCompare(b.name));
  const nm=p=>`<td><div class="t-name">${esc(p.name)}</div><div class="t-sub">${esc(p.brand)}</div></td>`;
  if(!list.length)return '<div class="table-wrap"><div class="empty">No fragrance matches.</div></div>';
  return `<div class="table-wrap cart"><table><thead><tr><th>Fragrance</th>${f.tab==='oil'?`<th class="num">Rs per kg</th><th class="num">1 g</th>${GRAMS.slice(0,5).map(g=>`<th class="num">${g} g</th>`).join('')}`:SIZES.map(s=>`<th class="num">${s} ml (Rs)</th>`).join('')}</tr></thead><tbody>
  ${list.map(p=>f.tab==='oil'?`<tr>${nm(p)}<td class="num"><input class="input p" inputmode="decimal" value="${p.price}" data-ch="oil-price" data-id="${p.id}" aria-label="${esc(p.name)} rate per kg"></td><td class="num">${rate(p.price/1000)}</td>${GRAMS.slice(0,5).map(g=>`<td class="num">${money(p.price*g/1000)}</td>`).join('')}</tr>`
    :`<tr>${nm(p)}${SIZES.map(s=>{const x=perfumeNamed(p.name,s);return `<td class="num"><input class="input p" inputmode="numeric" placeholder="Not set" value="${x?x.price:''}" data-ch="perf-price" data-n="${esc(p.name)}" data-s="${s}" aria-label="${esc(p.name)} ${s} ml price"></td>`}).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="muted small">${list.length} fragrances. A new price applies to new orders only; old invoices keep their price.</p>`;
}
VIEWS.prices=function(){
  const f=UI.pr;
  return `<div class="toolbar"><div class="seg" role="group" aria-label="Price list">${[['oil','Wholesale oil'],['perfume','Retail perfume']].map(([k,l])=>`<button type="button" class="${f.tab===k?'on':''}" aria-pressed="${f.tab===k}" data-act="pr-tab" data-t="${k}">${l}</button>`).join('')}</div>
  <input class="input grow" type="search" placeholder="Search fragrance or brand" value="${esc(f.q)}" data-in="pr-q" aria-label="Search price list"></div><div id="pr-list">${priceRows()}</div>`;
};

/* New order */
function clientBox(){
  if(D.picking){
    const q=D.cq.toLowerCase();
    const list=S.clients.filter(c=>!q||[c.name,c.contact,c.phone,c.city].join(' ').toLowerCase().includes(q)).slice(0,8);
    return `<div class="picker"><input class="input" id="cli-q" placeholder="Search client by name, phone or city" value="${esc(D.cq)}" data-in="cli-q" autocomplete="off" autofocus>
      <div class="results" id="cli-results">${cliResults(list)}</div></div>`;
  }
  const c=client(D.clientId);
  return `<div class="client-card"><div><div class="t-name">${esc(c.name)}</div><div class="t-sub">${esc([c.contact,c.phone,c.city].filter(Boolean).join(', '))}</div>
    ${!c.walkin&&clientBalance(c.id)>0?`<div class="warn-txt">Previous balance ${money(clientBalance(c.id))}</div>`:''}</div>
    <button type="button" class="btn sm" data-act="pick-client-open">Change</button></div>
    ${c.walkin?`<div class="form" style="margin-top:12px"><label class="f"><span>Customer name (optional)</span><input class="input" value="${esc(D.walkName)}" data-in="d" data-f="walkName"></label>
      <label class="f"><span>Phone (optional)</span><input class="input" inputmode="tel" value="${esc(D.walkPhone)}" data-in="d" data-f="walkPhone"></label></div>`:''}`;
}
function cliResults(list){
  return (list.length?list.map(c=>`<button type="button" class="res" data-act="pick-client" data-id="${c.id}"><span><span class="t-name">${esc(c.name)}</span><br><span class="t-sub">${esc([c.phone,c.city].filter(Boolean).join(', '))}</span></span><span class="t-sub">${c.walkin?'':money(clientBalance(c.id))+' due'}</span></button>`).join('')
    :`<div class="muted small" style="padding:6px 2px">No client found.</div>`)+`<button type="button" class="btn ghost sm" data-act="client-form" data-from="order">Add a new client</button>`;
}
function prodResults(q){
  if(!q.trim())return '';
  const words=q.toLowerCase().split(/\s+/).filter(Boolean);
  const list=S.products.filter(p=>p.active!==false&&forSale(p,D.sale)&&words.every(w=>[p.name,p.brand,p.sku,p.aliases,p.category,TYPES[p.type].label].join(' ').toLowerCase().includes(w)))
    .sort((a,b)=>b.name.toLowerCase().startsWith(words[0])-a.name.toLowerCase().startsWith(words[0])||a.name.localeCompare(b.name,'en',{numeric:true})).slice(0,40);
  if(!list.length)return `<div class="muted small" style="padding:6px 2px">No product found. Add it in the catalog first.</div>`;
  return list.map(p=>`<button type="button" class="res" data-act="add-item" data-id="${p.id}"><span><span class="t-name">${esc(p.name)}</span><br><span class="t-sub">${TYPES[p.type].label}${p.brand?', '+esc(p.brand):''}</span></span><span style="text-align:right">${p.type==='oil'?rate(p.price/1000)+' / g':p.price?money(p.price):'Type price'}<br>${stockTag(p)}</span></button>`).join('');
}
function lineWarn(i){const p=product(i.productId);if(!p)return '';return p.stock!=null&&num(i.qty)*(i.factor||1)>p.stock?`Only ${qtyU(p.stock,p.unit)} in stock`:''}
function cartHTML(){
  if(!D.items.length)return `<div class="empty" style="padding:24px 8px">${D.sale==='retail'?'Search above to add a perfume or attar.':'Search above to add a fragrance oil, then type the grams.'} Use the buttons below for bottles and other items.</div>`;
  return `<div class="table-wrap cart lines"><table><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate (Rs)</th><th class="num">Amount</th><th></th></tr></thead><tbody>
  ${D.items.map((i,ix)=>`<tr><td>${i.custom?`<input class="input" style="min-width:130px" value="${esc(i.name)}" data-in="line" data-f="name" data-i="${ix}" aria-label="Item name" placeholder="Item name">`:`<div class="t-name">${esc(i.name)}</div>`}${i.unit==='g'?`<div class="grams">${GRAMS.map(g=>`<button type="button" data-act="set-qty" data-i="${ix}" data-q="${g}">${g===1000?'1 kg':g+' g'}</button>`).join('')}</div>`:''}<div class="warn-txt" id="lw-${ix}">${lineWarn(i)}</div></td>
  <td class="num"><input class="input q" inputmode="decimal" value="${esc(i.qty)}" data-in="line" data-f="qty" data-i="${ix}" aria-label="Quantity in ${i.unit}"> <span class="t-sub">${i.unit}</span></td>
  <td class="num"><input class="input p" inputmode="numeric" value="${esc(i.price)}" data-in="line" data-f="price" data-i="${ix}" aria-label="Rate per ${i.unit}"><div class="t-sub">per ${i.unit}${i.unit==='g'?`, <span id="kg-${ix}">${money(num(i.price)*1000)}</span>/kg`:''}</div></td>
  <td class="num" id="lt-${ix}">${money(num(i.qty)*num(i.price))}</td>
  <td><button type="button" class="icon-btn" data-act="rm-item" data-i="${ix}" aria-label="Remove ${esc(i.name)}">×</button></td></tr>`).join('')}
  </tbody></table></div>`;
}
function totalsHTML(){
  const t=calc(D.items,D.discount,D.delivery), pay=Math.min(Math.max(0,num(D.payNow)),t.total);
  return `<div class="tot"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
  ${t.discount?`<div class="tot"><span>Discount</span><span>-${money(t.discount)}</span></div>`:''}
  ${S.settings.taxOn?`<div class="tot"><span>${esc(t.taxName)} ${t.taxRate}%</span><span>${money(t.tax)}</span></div>`:''}
  ${t.delivery?`<div class="tot"><span>Delivery</span><span>${money(t.delivery)}</span></div>`:''}
  <div class="tot grand"><span>Total</span><span>${money(t.total)}</span></div>
  ${pay?`<div class="tot"><span>Paid now</span><span>${money(pay)}</span></div><div class="tot"><span>Balance</span><span>${money(t.total-pay)}</span></div>`:''}`;
}
VIEWS.neworder=function(){
  return `<div class="order-grid">
  <div class="stack">
    <section class="panel"><div class="panel-head"><h2>Client</h2></div><div id="client-box">${clientBox()}</div></section>
    <section class="panel"><div class="panel-head"><h2>Items</h2><div class="seg" role="group" aria-label="Sale type">${Object.entries(SALE).map(([k,l])=>`<button type="button" class="${D.sale===k?'on':''}" aria-pressed="${D.sale===k}" data-act="sale" data-s="${k}">${l}</button>`).join('')}</div></div>
      <div class="picker"><input class="input" id="prod-q" type="search" placeholder="${D.sale==='retail'?'Search perfume or attar':'Search fragrance oil'}" data-in="prod-q" autocomplete="off" aria-label="Search a product to add"><div class="results" id="prod-results"></div></div>
      <div id="cart" style="margin-top:12px">${cartHTML()}</div>
      <div class="extras"><span class="muted small">Add with your own price:</span>${['Bottle','Cap','Box','Engraving','Printing','Other item'].map(x=>`<button type="button" class="btn sm" data-act="add-custom" data-n="${x}">${x}</button>`).join('')}</div>
    </section>
  </div>
  <aside class="panel summary">
    <div class="panel-head"><h2>Bill</h2>${S.settings.taxOn?'':'<span class="muted small">Tax is off</span>'}</div>
    <div class="sum-fields">
      <div class="two"><label class="f"><span>Order date</span><input class="input" type="date" value="${esc(D.date)}" data-in="d" data-f="date"></label>
      <label class="f"><span>Status</span><select class="input" data-ch="d" data-f="status">${STATUSES.map(s=>`<option value="${s}" ${D.status===s?'selected':''}>${SL[s]}</option>`).join('')}</select></label></div>
      <div class="two"><label class="f"><span>Discount (Rs)</span><input class="input" inputmode="numeric" value="${esc(D.discount)}" data-in="d" data-f="discount" placeholder="0"></label>
      <label class="f"><span>Delivery cost (Rs)</span><input class="input" inputmode="numeric" value="${esc(D.delivery)}" data-in="d" data-f="delivery" placeholder="0"></label></div>
      <label class="f"><span>Courier and route</span><input class="input" value="${esc(D.courier)}" data-in="d" data-f="courier" placeholder="e.g. TCS, Karachi to Multan"></label>
      <div class="two"><label class="f"><span>Payment received now (Rs)</span><input class="input" inputmode="numeric" value="${esc(D.payNow)}" data-in="d" data-f="payNow" placeholder="0"></label>
      <label class="f"><span>Method</span><select class="input" data-ch="d" data-f="payMethod">${METHODS.map(m=>`<option ${D.payMethod===m?'selected':''}>${m}</option>`).join('')}</select></label></div>
      <label class="f"><span>Note on bill</span><input class="input" value="${esc(D.notes)}" data-in="d" data-f="notes"></label>
    </div>
    <div id="totals">${totalsHTML()}</div>
    <button type="button" class="btn primary" style="width:100%;margin-top:16px;padding:12px" data-act="create-order">Create invoice</button>
  </aside></div>`;
};

/* Orders */
function ordFiltered(){
  const f=UI.ord, q=f.q.toLowerCase();
  return [...S.orders].filter(o=>(!f.status||o.status===f.status)&&(!f.pay||payState(o)===f.pay)&&(!q||(o.no+' '+o.clientName+' '+(o.clientPhone||'')).toLowerCase().includes(q)))
    .sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt));
}
function ordList(){
  const rows=ordFiltered();
  if(!rows.length)return `<div class="table-wrap"><div class="empty"><strong>${S.orders.length?'No orders match':'No orders yet'}</strong>${S.orders.length?'Change the filters.':'Orders you create will be listed here.'}</div></div>`;
  return `<div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Client</th><th class="num">Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>
  ${rows.map(o=>{const ps=payState(o);return `<tr class="click" data-act="open-order" data-id="${o.id}"><td><div class="t-name">${esc(o.no)}</div><div class="t-sub">${fDate(o.date)}</div></td><td>${esc(o.clientName)}<div class="t-sub">${o.items.length} item${o.items.length===1?'':'s'}</div></td><td class="num">${money(o.total)}</td><td>${chip(ps,PL[ps])}</td><td>${chip(o.status,SL[o.status])}</td></tr>`}).join('')}
  </tbody></table></div>`;
}
VIEWS.orders=function(){
  const f=UI.ord;
  return `<div class="toolbar"><input class="input grow" type="search" placeholder="Search invoice number or client" value="${esc(f.q)}" data-in="ord-q" aria-label="Search orders">
  <select class="input" data-ch="ord-f" data-k="status" aria-label="Status"><option value="">All statuses</option>${[...STATUSES,'cancelled'].map(s=>`<option value="${s}" ${f.status===s?'selected':''}>${SL[s]}</option>`).join('')}</select>
  <select class="input" data-ch="ord-f" data-k="pay" aria-label="Payment"><option value="">Any payment</option>${['unpaid','partial','paid'].map(s=>`<option value="${s}" ${f.pay===s?'selected':''}>${PL[s]}</option>`).join('')}</select></div>
  <div id="ord-list">${ordList()}</div>`;
};

/* Clients */
function cliList(){
  const q=UI.cli.q.toLowerCase();
  const rows=S.clients.filter(c=>!q||[c.name,c.contact,c.phone,c.city].join(' ').toLowerCase().includes(q)).sort((a,b)=>(b.walkin?1:0)-(a.walkin?1:0)||a.name.localeCompare(b.name));
  if(!rows.length)return `<div class="table-wrap"><div class="empty"><strong>No clients match</strong>Change the search or add a client.</div></div>`;
  return `<div class="table-wrap"><table><thead><tr><th>Client</th><th class="hide-sm">City</th><th class="num">Orders</th><th class="num">Purchased</th><th class="num">Balance</th></tr></thead><tbody>
  ${rows.map(c=>{const os=S.orders.filter(o=>o.clientId===c.id&&o.status!=='cancelled');const b=clientBalance(c.id);
    return `<tr class="click" data-act="open-client" data-id="${c.id}"><td><div class="t-name">${esc(c.name)}</div><div class="t-sub">${esc([c.contact,c.phone].filter(Boolean).join(', '))}</div></td><td class="hide-sm">${esc(c.city)}</td><td class="num">${os.length}</td><td class="num">${money(os.reduce((a,o)=>a+o.total,0))}</td><td class="num" style="${b>0?'color:var(--bad)':''}">${money(b)}</td></tr>`}).join('')}
  </tbody></table></div>`;
}
VIEWS.clients=function(){
  return `<div class="toolbar"><input class="input grow" type="search" placeholder="Search name, phone or city" value="${esc(UI.cli.q)}" data-in="cli-search" aria-label="Search clients"></div><div id="cli-list">${cliList()}</div>`;
};

/* Ledger */
function ledgerEntries(range){
  const E=[];
  S.orders.forEach(o=>{if(o.status!=='cancelled'&&inR(o.date,range))E.push({date:o.date,at:o.createdAt,kind:'Sale',ref:o.no,party:o.clientName,method:'',billed:o.total,inn:0,out:0,act:'open-order',id:o.id})});
  S.payments.forEach(p=>{if(inR(p.date,range)){const o=p.orderId&&orderById(p.orderId);const c=client(p.clientId);E.push({date:p.date,at:p.createdAt,kind:'Payment received',ref:o?o.no:'On account',party:c?c.name:'',method:p.method,billed:0,inn:p.amount,out:0,act:'payment-view',id:p.id})}});
  S.expenses.forEach(x=>{if(inR(x.date,range))E.push({date:x.date,at:x.createdAt,kind:'Expense',ref:x.note||'',party:x.category,method:x.method,billed:0,inn:0,out:x.amount,act:'expense-form',id:x.id})});
  return E.sort((a,b)=>b.date.localeCompare(a.date)||String(b.at).localeCompare(String(a.at)));
}
VIEWS.ledger=function(){
  const f=UI.led, range=periodRange(f.period,f.from,f.to), E=ledgerEntries(range);
  const inn=E.reduce((a,e)=>a+e.inn,0), out=E.reduce((a,e)=>a+e.out,0), billed=E.reduce((a,e)=>a+e.billed,0);
  const recv=S.clients.reduce((a,c)=>a+Math.max(0,clientBalance(c.id)),0);
  return `<div class="toolbar">${segBtns('led',f.period,'led-p')}${f.period==='custom'?customRange('led',f):''}</div>
  <div class="rep-grid">
    <div class="stat"><div class="k">Invoiced</div><div class="v">${money(billed)}</div></div>
    <div class="stat"><div class="k">Received</div><div class="v">${money(inn)}</div></div>
    <div class="stat"><div class="k">Expenses</div><div class="v">${money(out)}</div></div>
    <div class="stat"><div class="k">Net cash</div><div class="v" style="${inn-out<0?'color:var(--bad)':''}">${money(inn-out)}</div><div class="h">Outstanding from clients ${money(recv)}</div></div>
  </div>
  ${E.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Entry</th><th>Party or category</th><th class="hide-sm">Method</th><th class="num">Invoiced</th><th class="num">Received</th><th class="num">Paid out</th></tr></thead><tbody>
  ${E.map(e=>`<tr class="click" data-act="${e.act}" data-id="${e.id}"><td class="nowrap">${fDate(e.date)}</td><td>${esc(e.kind)}<div class="t-sub">${esc(e.ref)}</div></td><td>${esc(e.party)}</td><td class="hide-sm">${esc(e.method)}</td>
  <td class="num">${e.billed?money(e.billed):''}</td><td class="num" style="color:var(--ok)">${e.inn?money(e.inn):''}</td><td class="num" style="color:var(--bad)">${e.out?money(e.out):''}</td></tr>`).join('')}
  </tbody></table></div>`:`<div class="table-wrap"><div class="empty"><strong>Nothing recorded in this period</strong>Sales, payments and expenses appear here as you record them.</div></div>`}`;
};
const customRange=(k,f)=>`<label class="f"><input class="input" type="date" value="${esc(f.from)}" data-ch="${k}-range" data-k="from" aria-label="From"></label><label class="f"><input class="input" type="date" value="${esc(f.to)}" data-ch="${k}-range" data-k="to" aria-label="To"></label>`;

/* Reports */
function reportData(){
  const f=UI.rep, range=periodRange(f.period,f.from,f.to);
  const O=live().filter(o=>inR(o.date,range));
  const P=S.payments.filter(p=>inR(p.date,range));
  const X=S.expenses.filter(x=>inR(x.date,range));
  const prod={};
  O.forEach(o=>o.items.forEach(i=>{const k=i.productId||i.name;const r=prod[k]||(prod[k]={name:i.name,type:i.type,unit:i.unit,qty:0,rev:0,cost:0,costKnown:true});r.qty+=num(i.qty);r.rev+=i.amount;if(num(i.cost)>0)r.cost+=r0(num(i.qty)*num(i.cost));else r.costKnown=false}));
  const cli={};
  O.forEach(o=>{const r=cli[o.clientId]||(cli[o.clientId]={name:o.clientName,orders:0,billed:0,paid:0});r.orders++;r.billed+=o.total});
  P.forEach(p=>{const c=client(p.clientId);const r=cli[p.clientId]||(cli[p.clientId]={name:c?c.name:'',orders:0,billed:0,paid:0});r.paid+=p.amount});
  const daily={};
  O.forEach(o=>{const r=daily[o.date]||(daily[o.date]={orders:0,sales:0,received:0});r.orders++;r.sales+=o.total});
  P.forEach(p=>{const r=daily[p.date]||(daily[p.date]={orders:0,sales:0,received:0});r.received+=p.amount});
  const exp={};X.forEach(x=>{exp[x.category]=(exp[x.category]||0)+x.amount});
  const s=k=>O.reduce((a,o)=>a+o[k],0);
  return {range,O,P,X,prod:Object.values(prod).sort((a,b)=>b.rev-a.rev),cli:Object.entries(cli).map(([id,r])=>Object.assign({id},r)).sort((a,b)=>b.billed-a.billed),
    daily:Object.entries(daily).sort((a,b)=>b[0].localeCompare(a[0])),exp:Object.entries(exp).sort((a,b)=>b[1]-a[1]),
    sum:{orders:O.length,gross:s('subtotal'),discount:s('discount'),tax:s('tax'),delivery:s('delivery'),total:s('total'),received:P.reduce((a,p)=>a+p.amount,0),expenses:X.reduce((a,x)=>a+x.amount,0)}};
}
VIEWS.reports=function(){
  const f=UI.rep, R=reportData(), s=R.sum;
  const sec=(title,key,head,body,empty)=>`<div class="section"><div class="section-head"><h2>${title}</h2><button type="button" class="btn sm" data-act="export" data-r="${key}" ${body?'':'disabled'}>Export CSV</button></div>
    ${body?`<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`:`<div class="table-wrap"><div class="empty">${empty}</div></div>`}</div>`;
  return `<div class="toolbar">${segBtns('rep',f.period,'rep-p')}${f.period==='custom'?customRange('rep',f):''}<button type="button" class="btn sm" data-act="export" data-r="orders" ${R.O.length?'':'disabled'}>Export all orders</button></div>
  <div class="rep-grid">
    <div class="stat"><div class="k">Orders</div><div class="v">${s.orders}</div></div>
    <div class="stat"><div class="k">Invoiced</div><div class="v">${money(s.total)}</div><div class="h">Discounts ${money(s.discount)}</div></div>
    <div class="stat"><div class="k">Received</div><div class="v">${money(s.received)}</div><div class="h">Expenses ${money(s.expenses)}</div></div>
    <div class="stat"><div class="k">${esc(S.settings.taxName||'Tax')} collected</div><div class="v">${money(s.tax)}</div><div class="h">Delivery billed ${money(s.delivery)}</div></div>
  </div>
  ${sec('Sales by product','products','<th>Product</th><th class="num">Qty sold</th><th class="num">Sales</th><th class="num">Est. profit</th>',
    R.prod.map(r=>`<tr><td><div class="t-name">${esc(r.name)}</div><div class="t-sub">${TYPES[r.type]?TYPES[r.type].label:''}</div></td><td class="num">${qtyU(r.qty,r.unit)}</td><td class="num">${money(r.rev)}</td><td class="num">${r.costKnown&&r.cost?money(r.rev-r.cost):'<span class="muted">Add cost</span>'}</td></tr>`).join(''),'No sales in this period.')}
  ${sec('Sales by client','clients','<th>Client</th><th class="num">Orders</th><th class="num">Bought</th><th class="num">Paid</th><th class="num">Balance now</th>',
    R.cli.map(r=>`<tr class="click" data-act="open-client" data-id="${r.id}"><td>${esc(r.name)}</td><td class="num">${r.orders}</td><td class="num">${money(r.billed)}</td><td class="num">${money(r.paid)}</td><td class="num">${money(clientBalance(r.id))}</td></tr>`).join(''),'No client activity in this period.')}
  ${sec('Daily sales','daily','<th>Date</th><th class="num">Orders</th><th class="num">Invoiced</th><th class="num">Received</th>',
    R.daily.map(([d,r])=>`<tr><td>${fDate(d)}<div class="t-sub">${hijri(d)}</div></td><td class="num">${r.orders}</td><td class="num">${money(r.sales)}</td><td class="num">${money(r.received)}</td></tr>`).join(''),'No sales in this period.')}
  ${sec('Expenses by category','expenses','<th>Category</th><th class="num">Amount</th>',
    R.exp.map(([c,a])=>`<tr><td>${esc(c)}</td><td class="num">${money(a)}</td></tr>`).join(''),'No expenses in this period.')}
  <p class="muted small" style="margin-top:14px">Product sales are line totals before discount. Profit shows only for products with a cost price.</p>`;
};
function exportReport(key){
  const R=reportData(), tag=R.range[0]==='0000-01-01'?'all-time':R.range[0]+'_to_'+R.range[1];
  let rows;
  if(key==='products')rows=[['Product','Type','Qty','Unit','Sales (Rs)','Cost (Rs)','Est. profit (Rs)'],...R.prod.map(r=>[r.name,TYPES[r.type]?TYPES[r.type].label:'',+r.qty.toFixed(3),r.unit,r.rev,r.costKnown?r.cost:'',r.costKnown&&r.cost?r.rev-r.cost:''])];
  else if(key==='clients')rows=[['Client','Orders','Bought (Rs)','Paid (Rs)','Balance now (Rs)'],...R.cli.map(r=>[r.name,r.orders,r.billed,r.paid,clientBalance(r.id)])];
  else if(key==='daily')rows=[['Date','Hijri','Orders','Invoiced (Rs)','Received (Rs)'],...R.daily.map(([d,r])=>[d,hijri(d),r.orders,r.sales,r.received])];
  else if(key==='expenses')rows=[['Date','Category','Method','Note','Amount (Rs)'],...R.X.map(x=>[x.date,x.category,x.method,x.note,x.amount])];
  else rows=[['Invoice','Date','Client','Phone','Status','Payment','Item','Qty','Unit','Rate','Amount','Subtotal','Discount','Tax','Delivery','Total','Paid'],
    ...R.O.flatMap(o=>o.items.map((i,ix)=>[o.no,o.date,o.clientName,o.clientPhone||'',SL[o.status],PL[payState(o)],i.name,i.qty,i.unit,i.price,i.amount,ix?'':o.subtotal,ix?'':o.discount,ix?'':o.tax,ix?'':o.delivery,ix?'':o.total,ix?'':orderPaid(o)]))];
  saveFile(`hoc-${key}-${tag}.csv`,csv(rows));
}

/* Settings */
VIEWS.guide=function(){
  return `<div class="settings guide">
  <section class="panel"><div class="panel-head"><h2>How to use the software</h2></div>
    ${GUIDE.map((g,i)=>`<details ${i?'':'open'}><summary>${esc(g.t)}</summary><ol>${g.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${g.n?`<p class="note">${esc(g.n)}</p>`:''}</details>`).join('')}</section>
  <section class="panel"><div class="panel-head"><h2>Use ChatGPT as your operator</h2></div>
    <p>ChatGPT can work in this software through your own Chrome browser, the same way you do.</p>
    <ol><li>Sign in here first, in the Chrome that ChatGPT controls.</li><li>Copy one of the instructions below and paste it into ChatGPT.</li><li>Replace the parts in [brackets] with your details.</li><li>Check the summary ChatGPT shows you, then reply yes.</li></ol>
    <p class="note">ChatGPT can make mistakes. Always check the client, quantity and total before you say yes.</p>
    ${PROMPTS.map((p,i)=>`<details><summary>${esc(p.t)}</summary><pre>${esc(p.p)}</pre><button type="button" class="btn primary" data-act="copy-prompt" data-i="${i}">Copy instructions</button></details>`).join('')}</section>
  </div>`;
};
VIEWS.settings=function(){
  const s=S.settings, T=today();
  const fld=(k,label,type='text',extra='')=>`<label class="f"><span>${label}</span><input class="input" type="${type}" value="${esc(s[k])}" data-ch="set" data-k="${k}" ${extra}></label>`;
  return `<div class="settings">
  <section class="panel"><div class="panel-head"><h2>Business details</h2><span class="muted small">Printed on every invoice</span></div>
    <div class="form">${fld('name','Business name')}${fld('tagline','Tagline')}<div class="full">${fld('address','Address')}</div>${fld('phone','Phone','tel')}${fld('email','Email','email')}${fld('ntn','NTN or STRN')}<label class="f full"><span>Terms and notes (one per line)</span><textarea class="input" rows="4" data-ch="set" data-k="terms">${esc(s.terms)}</textarea></label></div></section>
  <section class="panel"><div class="panel-head"><h2>Invoices</h2></div>
    <div class="form">${fld('prefix','Invoice number prefix')}<div class="f"><span class="muted small">Next number for today</span><div style="padding-top:8px"><strong>${esc(nextInvoiceNo(T))}</strong></div></div>
    <label class="f"><span>Hijri date adjustment</span><select class="input" data-ch="set" data-k="hijriOffset">${[-2,-1,0,1,2].map(n=>`<option value="${n}" ${+s.hijriOffset===n?'selected':''}>${n>0?'+':''}${n} day${Math.abs(n)===1?'':'s'}</option>`).join('')}</select></label>
    <div class="f"><span class="muted small">Today on the invoice</span><div style="padding-top:8px">${fDate(T)}<br><strong>${hijri(T)}</strong></div></div></div>
    <p class="muted small" style="margin-bottom:0">Pakistan's moon sighting can differ from the Umm al-Qura calendar by a day. Adjust here if the Hijri date is off.</p></section>
  <section class="panel"><div class="panel-head"><h2>Tax</h2></div>
    <label class="switch"><input type="checkbox" ${s.taxOn?'checked':''} data-ch="set-bool" data-k="taxOn"> Add tax to new invoices</label>
    <div class="form" style="margin-top:14px">${fld('taxName','Tax name')}${fld('taxRate','Rate (%)','number','min="0" step="0.01"')}</div>
    <p class="muted small" style="margin-bottom:0">Applies to new invoices only. Existing invoices keep the tax they were created with. Confirm with your accountant before charging sales tax.</p></section>
  <section class="panel"><div class="panel-head"><h2>Appearance</h2></div>
    <label class="f" style="max-width:260px"><span>Theme</span><select class="input" data-ch="set" data-k="theme"><option value="system" ${(localStorage.getItem('hoc-theme')||'system')==='system'?'selected':''}>Match device</option><option value="light" ${(localStorage.getItem('hoc-theme')||'system')==='light'?'selected':''}>Light</option><option value="dark" ${(localStorage.getItem('hoc-theme')||'system')==='dark'?'selected':''}>Dark</option></select></label></section>
  <section class="panel"><div class="panel-head"><h2>Data</h2></div>
    <p class="muted small" style="margin-top:0">Everyone signed in sees the same data. Download a backup every week and keep it somewhere safe.</p>
    <button type="button" class="btn" data-act="backup">Download backup</button></section>
  </div>`;
};

/* ---------- Modals ---------- */
let CONFIRM=null;
function modal(title,body,foot,wide){
  $('#modal-root').innerHTML=`<div class="overlay" data-act="overlay"><div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="m-title">
  <header class="m-head"><h2 id="m-title">${esc(title)}</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">×</button></header>
  <div class="m-body">${body}</div>${foot?`<footer class="m-foot">${foot}</footer>`:''}</div></div>`;
  document.body.classList.add('modal-open');
  setTimeout(()=>{const f=$('#modal-root [autofocus]')||$('#modal-root .m-body input, #modal-root .m-body select');f&&window.innerWidth>820&&f.focus()},40);
}
function closeModal(){$('#modal-root').innerHTML='';document.body.classList.remove('modal-open');if(DIRTY)setTimeout(refresh,0)}
function confirmBox(title,msg,okLabel,fn,danger){CONFIRM=fn;modal(title,`<p style="margin:0">${msg}</p>`,`<button type="button" class="btn" data-act="close">Keep it</button><button type="button" class="btn ${danger?'danger':'primary'}" data-act="confirm-ok">${esc(okLabel)}</button>`)}
const val=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
const opt=(arr,cur)=>arr.map(a=>`<option ${a===cur?'selected':''}>${esc(a)}</option>`).join('');

function productForm(id){
  const p=id?product(id):{type:'oil',unit:'kg',gender:'',price:'',cost:'',stock:'',reorder:'',name:'',brand:'',sku:'',category:'',country:'',aliases:'',notes:''};
  
  const body=`<div class="form">
    <label class="f"><span>Type</span><select class="input" id="pf-type" data-ch="pf-type">${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${p.type===k?'selected':''}>${t.label}</option>`).join('')}</select></label>
    <label class="f"><span>Unit</span><select class="input" id="pf-unit">${UNITS.map(u=>`<option ${p.unit===u?'selected':''}>${u}</option>`).join('')}</select></label>
    <label class="f full"><span>Product name</span><input class="input" id="pf-name" value="${esc(p.name)}" autofocus></label>
    <label class="f"><span>Brand or house</span><input class="input" id="pf-brand" value="${esc(p.brand)}"></label>
    <label class="f"><span>SKU code</span><input class="input" id="pf-sku" value="${esc(p.sku)}"></label>
    <label class="f"><span>Scent family or category</span><input class="input" id="pf-category" value="${esc(p.category)}"></label>
    <label class="f"><span>For</span><select class="input" id="pf-gender"><option value="">Not set</option>${opt(GENDERS,p.gender)}</select></label>
    <label class="f"><span>Country</span><input class="input" id="pf-country" value="${esc(p.country)}"></label>
    <label class="f"><span>Selling price (Rs per <span id="pf-u1">${p.unit}</span>)</span><input class="input" id="pf-price" inputmode="numeric" value="${esc(p.price)}"></label>
    <label class="f"><span>Cost price (Rs per unit)</span><input class="input" id="pf-cost" inputmode="numeric" value="${esc(p.cost||'')}" placeholder="Needed for profit reports"></label>
    ${id?`<div class="f"><span class="muted small">Stock on hand</span><div style="padding-top:8px">${stockTag(p)} <button type="button" class="btn ghost sm" data-act="stock-form" data-id="${p.id}">Adjust stock</button></div></div>`
      :`<label class="f"><span>Opening stock</span><input class="input" id="pf-stock" inputmode="decimal" value="${esc(p.stock)}" placeholder="Leave blank if not counted"></label>`}
    <label class="f"><span>Reorder alert at</span><input class="input" id="pf-reorder" inputmode="decimal" value="${esc(p.reorder)}" placeholder="0"></label>
    <label class="f full"><span>Other names for search</span><input class="input" id="pf-aliases" value="${esc(p.aliases)}" placeholder="e.g. baccarat, BR540"></label>
    <label class="f full"><span>Notes</span><textarea class="input" id="pf-notes">${esc(p.notes)}</textarea></label>
  </div>
  ${id?'<div id="pf-moves"></div>':''}`;
  modal(id?'Edit product':'Add product',body,`${id?`<button type="button" class="btn danger" data-act="archive-product" data-id="${id}">Remove</button><span class="spacer"></span>`:''}<button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn primary" data-act="save-product" data-id="${id||''}">${id?'Save changes':'Add product'}</button>`);
  if(id)DB.stockHistory(id).then(moves=>{const el=$('#pf-moves');if(el&&moves.length)el.innerHTML=`<div class="section"><h3 class="muted small" style="margin-bottom:6px">Recent stock changes</h3>${moves.map(m=>`<div class="list-row small"><span>${fDate(m.date)}, ${esc(m.note)}</span><span style="color:${m.qty<0?'var(--bad)':'var(--ok)'}">${m.qty>0?'+':''}${qtyU(m.qty,p.unit)}</span></div>`).join('')}</div>`}).catch(e=>console.error(e));
}
function saveProduct(id){
  const name=val('pf-name');if(!name){toast('Enter a product name.');return}
  const price=num(val('pf-price'));if(price<=0&&!HAND_PRICED.includes(val('pf-type'))){toast('Enter a selling price above zero.');return}
  const data={type:val('pf-type'),unit:val('pf-unit'),name,brand:val('pf-brand'),sku:val('pf-sku'),category:val('pf-category'),gender:val('pf-gender'),country:val('pf-country'),
    price:r0(price),cost:r0(num(val('pf-cost'))),reorder:num(val('pf-reorder')),aliases:val('pf-aliases'),notes:val('pf-notes')};
  if(data.sku&&S.products.some(p=>p.active!==false&&p.id!==id&&p.sku.toLowerCase()===data.sku.toLowerCase())){toast('Another product already uses SKU '+data.sku+'.');return}
  if(id){Object.assign(product(id),data)}
  else{const p=Object.assign({id:uid(),active:true,stock:val('pf-stock')===''?null:num(val('pf-stock')),createdAt:new Date().toISOString()},data);S.products.push(p);if(p.stock)S.moves.push({id:uid(),productId:p.id,date:today(),qty:p.stock,note:'Opening stock',createdAt:p.createdAt})}
  save();closeModal();render();toast(id?'Product saved':'Product added');
}
function stockForm(id){
  const p=product(id);
  modal('Adjust stock',`<p style="margin-top:0"><strong>${esc(p.name)}</strong><br><span class="muted">Now ${p.stock==null?'not set':qtyU(p.stock,p.unit)}</span></p>
  <div class="form"><label class="f"><span>Change</span><select class="input" id="sf-dir"><option value="1">Add stock (purchase or refill)</option><option value="-1">Remove stock (damage, sample, correction)</option></select></label>
  <label class="f"><span>Quantity (${p.unit})</span><input class="input" id="sf-qty" inputmode="decimal" autofocus></label>
  <label class="f full"><span>Note</span><input class="input" id="sf-note" placeholder="e.g. Received from supplier"></label></div>`,
  `<button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn primary" data-act="save-stock" data-id="${id}">Save stock</button>`);
}
function clientForm(id,from){
  const c=id?client(id):{name:'',contact:'',phone:'',city:'',address:'',ntn:'',notes:''};
  modal(id?'Edit client':'Add client',`<div class="form">
    <label class="f full"><span>Business or client name</span><input class="input" id="cf-name" value="${esc(c.name)}" autofocus></label>
    <label class="f"><span>Contact person</span><input class="input" id="cf-contact" value="${esc(c.contact)}"></label>
    <label class="f"><span>Phone</span><input class="input" id="cf-phone" inputmode="tel" value="${esc(c.phone)}"></label>
    <label class="f"><span>City</span><input class="input" id="cf-city" value="${esc(c.city)}"></label>
    <label class="f"><span>NTN (optional)</span><input class="input" id="cf-ntn" value="${esc(c.ntn)}"></label>
    <label class="f full"><span>Delivery address</span><textarea class="input" id="cf-address">${esc(c.address)}</textarea></label>
    <label class="f full"><span>Notes</span><input class="input" id="cf-notes" value="${esc(c.notes)}"></label></div>`,
  `${id&&!c.walkin&&!S.orders.some(o=>o.clientId===id)&&!S.payments.some(p=>p.clientId===id)?`<button type="button" class="btn danger" data-act="delete-client" data-id="${id}">Delete</button><span class="spacer"></span>`:''}<button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn primary" data-act="save-client" data-id="${id||''}" data-from="${from||''}">${id?'Save changes':'Add client'}</button>`);
}
function openClient(id){
  const c=client(id); if(!c)return;
  const os=S.orders.filter(o=>o.clientId===id&&o.status!=='cancelled').map(o=>({date:o.date,at:o.createdAt,label:'Invoice '+o.no,dr:o.total,cr:0,act:'open-order',id:o.id}));
  const ps=S.payments.filter(p=>p.clientId===id).map(p=>{const o=p.orderId&&orderById(p.orderId);return {date:p.date,at:p.createdAt,label:'Payment, '+p.method+(o?' for '+o.no:' on account'),dr:0,cr:p.amount,act:'payment-view',id:p.id}});
  const rows=[...os,...ps].sort((a,b)=>a.date.localeCompare(b.date)||String(a.at).localeCompare(String(b.at)));
  let run=0; const lines=rows.map(r=>{run+=r.dr-r.cr;return `<tr class="click" data-act="${r.act}" data-id="${r.id}"><td class="nowrap">${fDate(r.date)}</td><td>${esc(r.label)}</td><td class="num">${r.dr?money(r.dr):''}</td><td class="num">${r.cr?money(r.cr):''}</td><td class="num">${money(run)}</td></tr>`}).reverse().join('');
  const bal=clientBalance(id);
  modal(c.name,`<div class="meta"><div><div class="k">Contact</div>${esc(c.contact||'Not added')}<div class="t-sub">${esc(c.phone)}</div></div><div><div class="k">City</div>${esc(c.city||'Not added')}<div class="t-sub">${esc(c.address)}</div></div><div><div class="k">Balance due</div><span style="font-family:var(--serif);font-size:22px;${bal>0?'color:var(--bad)':''}">${money(bal)}</span></div></div>
  <h3 style="font-family:var(--serif);font-size:18px;margin-bottom:8px">Statement</h3>
  ${rows.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Entry</th><th class="num">Billed</th><th class="num">Paid</th><th class="num">Balance</th></tr></thead><tbody>${lines}</tbody></table></div>`:`<div class="table-wrap"><div class="empty">No invoices or payments yet.</div></div>`}`,
  `<button type="button" class="btn" data-act="client-form" data-id="${id}">Edit</button>${!c.walkin?`<button type="button" class="btn" data-act="pay-form" data-client="${id}">Record payment</button>`:''}<button type="button" class="btn primary" data-act="order-for" data-id="${id}">New order</button>`,true);
}
function openOrder(id){
  const o=orderById(id); if(!o)return;
  const paid=orderPaid(o), bal=o.total-paid, ps=payState(o), si=STATUSES.indexOf(o.status), next=STATUSES[si+1];
  const pays=S.payments.filter(p=>p.orderId===id);
  const body=`${o.status==='cancelled'?`<div class="note">This order was cancelled. Its stock was returned and it is excluded from sales.</div>`:`<div class="steps">${STATUSES.map((s,i)=>`<div class="${i<=si?'done':''}">${SL[s]}</div>`).join('')}</div>`}
  <div class="meta"><div><div class="k">Client</div>${esc(o.clientName)}<div class="t-sub">${esc([o.clientPhone,o.clientCity].filter(Boolean).join(', '))}</div></div>
  <div><div class="k">Date</div>${fDate(o.date)}<div class="t-sub">${hijri(o.date)}</div>${o.sale?`<div class="t-sub">${SALE[o.sale]}</div>`:''}</div>
  <div><div class="k">Payment</div>${chip(ps,PL[ps])}<div class="t-sub">${bal>0&&o.status!=='cancelled'?money(bal)+' due':''}</div></div></div>
  ${o.courier?`<p class="small" style="margin-top:0"><span class="muted">Courier and route:</span> ${esc(o.courier)}</p>`:''}
  <div class="table-wrap"><table><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>
  ${o.items.map(i=>`<tr><td>${esc(i.name)}</td><td class="num">${qtyU(i.qty,i.unit)}</td><td class="num">${rate(i.price)} / ${i.unit}</td><td class="num">${money(i.amount)}</td></tr>`).join('')}</tbody></table></div>
  <div class="totals-box"><div class="tot"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount?`<div class="tot"><span>Discount</span><span>-${money(o.discount)}</span></div>`:''}${o.tax?`<div class="tot"><span>${esc(o.taxName)} ${o.taxRate}%</span><span>${money(o.tax)}</span></div>`:''}${o.delivery?`<div class="tot"><span>Delivery</span><span>${money(o.delivery)}</span></div>`:''}
  <div class="tot grand"><span>Total</span><span>${money(o.total)}</span></div><div class="tot"><span>Paid</span><span>${money(paid)}</span></div>${o.status!=='cancelled'?`<div class="tot"><span>Balance</span><span>${money(bal)}</span></div>`:''}</div>
  ${pays.length?`<h3 class="muted small" style="margin:16px 0 6px">Payments</h3>${pays.map(p=>`<div class="list-row small click" data-act="payment-view" data-id="${p.id}" style="cursor:pointer"><span>${fDate(p.date)}, ${esc(p.method)}${p.ref?', '+esc(p.ref):''}</span><span>${money(p.amount)}</span></div>`).join('')}`:''}
  ${o.notes?`<p class="small"><span class="muted">Note:</span> ${esc(o.notes)}</p>`:''}${o.by?`<p class="small muted">Created by ${esc(o.by)}</p>`:''}`;
  const foot=`${o.status!=='cancelled'?`<button type="button" class="btn danger" data-act="cancel-order" data-id="${id}">Cancel order</button>`:''}<span class="spacer"></span>
  <button type="button" class="btn" data-act="print" data-id="${id}">Print</button><button type="button" class="btn" data-act="pdf" data-id="${id}">Download PDF</button>
  ${o.status!=='cancelled'&&bal>0?`<button type="button" class="btn" data-act="pay-form" data-order="${id}">Record payment</button>`:''}
  ${o.status!=='cancelled'&&next?`<button type="button" class="btn primary" data-act="advance" data-id="${id}">Mark ${SL[next].toLowerCase()}</button>`:''}`;
  modal('Invoice '+o.no,body,foot,true);
}
function payForm(orderId,clientId){
  const o=orderId&&orderById(orderId); const cid=o?o.clientId:clientId; const c=client(cid);
  const due=o?o.total-orderPaid(o):Math.max(0,clientBalance(cid));
  modal('Record payment',`<p style="margin-top:0">${esc(c?c.name:'')}${o?'<br><span class="muted">Invoice '+esc(o.no)+'</span>':'<br><span class="muted">Payment on account</span>'}</p>
  <div class="form"><label class="f"><span>Amount (Rs)</span><input class="input" id="py-amt" inputmode="numeric" value="${due>0?due:''}" autofocus></label>
  <label class="f"><span>Method</span><select class="input" id="py-method">${opt(METHODS,'Cash')}</select></label>
  <label class="f"><span>Date</span><input class="input" id="py-date" type="date" value="${today()}"></label>
  <label class="f"><span>Reference (optional)</span><input class="input" id="py-ref" placeholder="Transaction ID or cheque no."></label></div>`,
  `<button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn primary" data-act="save-pay" data-order="${orderId||''}" data-client="${cid}">Save payment</button>`);
}
function paymentView(id){
  const p=S.payments.find(x=>x.id===id); if(!p)return; const o=p.orderId&&orderById(p.orderId); const c=client(p.clientId);
  modal('Payment',`<div class="meta"><div><div class="k">Amount</div><span style="font-family:var(--serif);font-size:22px">${money(p.amount)}</span></div><div><div class="k">Method</div>${esc(p.method)}<div class="t-sub">${esc(p.ref)}</div></div><div><div class="k">Date</div>${fDate(p.date)}</div></div>
  <p class="small">${esc(c?c.name:'')}${o?', invoice '+esc(o.no):', on account'}</p>`,
  `<button type="button" class="btn danger" data-act="delete-pay" data-id="${id}">Delete payment</button><span class="spacer"></span><button type="button" class="btn" data-act="close">Close</button>`);
}
function expenseForm(id){
  const x=id?S.expenses.find(e=>e.id===id):{date:today(),category:EXP_CATS[0],amount:'',method:'Cash',note:''};
  modal(id?'Edit expense':'Add expense',`<div class="form">
    <label class="f"><span>Date</span><input class="input" type="date" id="ex-date" value="${esc(x.date)}"></label>
    <label class="f"><span>Amount (Rs)</span><input class="input" id="ex-amt" inputmode="numeric" value="${esc(x.amount)}" autofocus></label>
    <label class="f"><span>Category</span><select class="input" id="ex-cat">${opt(EXP_CATS,x.category)}</select></label>
    <label class="f"><span>Paid by</span><select class="input" id="ex-method">${opt(METHODS,x.method)}</select></label>
    <label class="f full"><span>Note</span><input class="input" id="ex-note" value="${esc(x.note)}" placeholder="e.g. 5 kg oil from supplier"></label></div>`,
  `${id?`<button type="button" class="btn danger" data-act="delete-expense" data-id="${id}">Delete</button><span class="spacer"></span>`:''}<button type="button" class="btn" data-act="close">Cancel</button><button type="button" class="btn primary" data-act="save-expense" data-id="${id||''}">${id?'Save changes':'Add expense'}</button>`);
}

/* ---------- Order creation ---------- */
/* HC-2026-1225-01: year, month and day, then a counter for that day */
const noBase=date=>(S.settings.prefix||'')+date.slice(0,4)+'-'+date.slice(5,7)+date.slice(8,10)+'-';
function nextInvoiceNo(date){
  const base=noBase(date);
  const n=S.orders.reduce((m,o)=>o.no.startsWith(base)?Math.max(m,parseInt(o.no.slice(base.length),10)||0):m,0)+1;
  return base+String(n).padStart(2,'0');
}
async function createOrder(){
  if(BUSY)return;
  if(!D.items.length){toast('Add at least one item.');return}
  const bad=D.items.find(i=>num(i.qty)<=0||num(i.price)<0);
  if(bad){toast('Check the quantity and rate for '+bad.name+'.');return}
  if(D.items.some(i=>!String(i.name).trim())){toast('Enter a name for every item.');return}
  const np=D.items.find(i=>!String(i.price).trim());if(np){toast('Enter the price for '+np.name+'.');return}
  if(!D.date){toast('Choose an order date.');return}
  const c=client(D.clientId), now=new Date().toISOString();
  const items=D.items.map(i=>({productId:i.productId,name:i.name,sku:i.sku,type:i.type,unit:i.unit,qty:+num(i.qty).toFixed(3),price:r3(num(i.price)),cost:i.cost||0,stockQty:product(i.productId)&&product(i.productId).stock!=null?+(num(i.qty)*(i.factor||1)).toFixed(6):0,amount:r0(num(i.qty)*num(i.price))}));
  const t=calc(items,D.discount,D.delivery);
  const s=S.settings, base=noBase(D.date), first=parseInt(nextInvoiceNo(D.date).slice(base.length),10);
  let no;BUSY=true;
  try{no=base+String(await DB.reserveNumber(base,first)).padStart(2,'0')}
  catch(e){console.error(e);toast('Could not create the invoice. Check the internet and try again.');return}
  finally{BUSY=false}
  const o=Object.assign({id:uid(),no,sale:D.sale,date:D.date,clientId:c.id,
    clientName:c.walkin?(D.walkName||'Walk-in customer'):c.name,clientPhone:c.walkin?D.walkPhone:c.phone,clientCity:c.city,clientAddress:c.walkin?'':c.address,clientNtn:c.ntn||'',
    items,courier:D.courier,notes:D.notes,status:D.status,history:[{status:D.status,at:now}],createdAt:now},t);
  S.orders.push(o);
  items.forEach(i=>{const p=product(i.productId);if(p&&i.stockQty){p.stock=+(p.stock-i.stockQty).toFixed(6);S.moves.push({id:uid(),productId:p.id,date:o.date,qty:-i.stockQty,note:'Sold on '+no,createdAt:now})}});
  const pay=Math.min(Math.max(0,r0(num(D.payNow))),o.total);
  if(pay>0)S.payments.push({id:uid(),orderId:o.id,clientId:c.id,amount:pay,method:D.payMethod,ref:'',date:o.date,createdAt:now});
  save(); D=newDraft(); UI.view='orders'; render(); openOrder(o.id); toast('Invoice '+no+' created');
}

/* ---------- Invoice PDF and print ---------- */
/* Size, quantity and unit price as printed: 25 g of oil is one 25gm pack; perfumes take the size from their name */
function invoiceLine(i){
  if(i.unit==='g')return {name:i.name,size:fq(i.qty,'g')+'gm',qty:1,unit:i.amount};
  if(i.unit!=='pcs')return {name:i.name,size:'1 '+i.unit,qty:i.qty,unit:i.price};
  const m=i.name.match(/^(.*\S)\s+(\d+(?:\.\d+)?)\s*ml$/i);
  return {name:m?m[1]:i.name,size:m?m[2]+'ml':'-',qty:i.qty,unit:i.price};
}
function buildPdf(o){
  const {jsPDF}=window.jspdf, doc=new jsPDF({unit:'pt',format:'a4',compress:true}), s=S.settings;
  doc.addFileToVFS('r.ttf',FONTS.Regular);doc.addFont('r.ttf','Spectral','normal');doc.addFileToVFS('b.ttf',FONTS.SemiBold);doc.addFont('b.ttf','Spectral','bold');
  const W=doc.internal.pageSize.getWidth(), H=doc.internal.pageSize.getHeight(), k=W/853, L=23;
  const gold=[190,146,72], ink=[18,18,26], black=[8,8,7], cream=[232,205,142], F=H-110;
  const n=v=>num(v).toLocaleString('en-US',{maximumFractionDigits:2});
  const font=(size,bold,color)=>{doc.setFont('Spectral',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...(color||ink))};
  const line=(x1,y1,x2,y2,w)=>{doc.setDrawColor(...gold);doc.setLineWidth(w||.7);doc.line(x1,y1,x2,y2)};
  const art=(name,x,y,scale)=>{const a=ART[name],b=a.b,z=k*(scale||1);doc.addImage(a.d,name==='waves'?'JPEG':'PNG',x,y,(b[2]-b[0])*z,(b[3]-b[1])*z,name,'FAST')};
  const page=()=>{
    doc.setFillColor(...black);doc.rect(5,5,W-10,122,'F');doc.setFillColor(...gold);doc.rect(5,127,W-10,3,'F');
    art('logo',70*k,28*k-3);art('tag',470*k,54*k-3);line(423*k,30,423*k,112,.9);
    const m=ART.mark.b,z=2.05;art('mark',(W-(m[2]-m[0])*k*z)/2,350,z);
    line(8,F,W-8,F);art('pin',23,F+14);art('wa',328*k,F+13);art('mail',328*k,F+36);line(206,F+16,206,F+56);line(404,F+16,404,F+56);
    font(8.2);doc.text(doc.splitTextToSize(s.address||'',146).concat(s.ntn?['NTN '+s.ntn]:[]).slice(0,4),52,F+22,{lineHeightFactor:1.35});
    font(8.8);doc.text(s.phone||'',256,F+26);doc.text(s.email||'',256,F+46);
    art('sign',610*k,F+9);font(6.4);doc.text('THE ART OF FINE FRAGRANCES',502,F+56,{align:'center',charSpace:.9});
    art('waves',0,H-60*k);
  };
  page();
  font(31);const tw=doc.getTextWidth('INVOICE')+7*2.6;doc.text('INVOICE',(W-tw)/2,174,{charSpace:2.6});line(29,164,(W-tw)/2-14,164);line((W+tw)/2+14,164,W-29,164);
  font(10.5);doc.text('To,',30,196);font(15,true);const nm=doc.splitTextToSize(o.clientName||'',330);doc.text(nm,30,214);
  let y=214+(nm.length-1)*17+14;font(9.5);
  [[o.clientPhone,o.clientCity].filter(Boolean).join(', '),o.clientAddress,o.clientNtn?'NTN '+o.clientNtn:'',o.courier?'Delivery: '+o.courier:''].filter(Boolean).forEach(t=>doc.splitTextToSize(String(t),340).forEach(l=>{doc.text(l,30,y);y+=12.5}));
  const [yy,mm,dd]=o.date.split('-');
  [['Invoice No:',o.no],['Date:',`${dd}.${mm}.${yy}`],['Hijri:',hijri(o.date)]].filter(r=>r[1]).forEach((r,i)=>{font(9.5);doc.text(r[0],424,204+i*17);doc.text(r[1],484,204+i*17)});
  if(o.status==='cancelled'){font(13,true,[176,42,42]);doc.text('CANCELLED',424,196-10)}
  const paid=orderPaid(o), sub=[];
  if(o.discount||o.tax||o.delivery){sub.push(['Subtotal',n(o.subtotal)]);if(o.discount)sub.push(['Discount','-'+n(o.discount)]);if(o.tax)sub.push([`${o.taxName} ${o.taxRate}%`,n(o.tax)]);if(o.delivery)sub.push(['Delivery',n(o.delivery)])}
  const pad={top:5,bottom:5,left:10,right:14};
  const bar=(a,b)=>[{content:a,colSpan:5,styles:{halign:'right',cellPadding:pad,fillColor:black,textColor:cream,fontStyle:'bold',fontSize:14.5}},{content:b,styles:{halign:'center',fillColor:[228,198,130],textColor:ink,fontStyle:'bold',fontSize:14.5}}];
  const row=(a,b,bold)=>[{content:a,colSpan:5,styles:{halign:'right',cellPadding:pad,fontStyle:bold?'bold':'normal'}},{content:b,styles:{halign:'right',fontStyle:bold?'bold':'normal'}}];
  const tail=[...sub.map(r=>row(...r)),bar('Total','Rs. '+n(o.total))];
  if(paid>0&&o.status!=='cancelled')tail.push(row('Advance / paid',n(paid)),row(paid>o.total?'Credit':'Balance due','Rs. '+n(Math.abs(o.total-paid)),true));
  let pg=1;
  doc.autoTable({startY:Math.max(y+4,256),margin:{left:L,right:23,top:144,bottom:H-F+12},rowPageBreak:'avoid',showHead:'everyPage',
    head:[['S.#','Fragrance Name','Size','Qty','Unit Price (Rs.)','Total (Rs.)']],
    body:[...o.items.map((i,ix)=>{const l=invoiceLine(i);return [ix+1,l.name,l.size,n(l.qty),n(l.unit),n(i.amount)]}),...tail],
    theme:'plain',styles:{font:'Spectral',fontSize:10,textColor:ink,cellPadding:{top:5,bottom:5,left:10,right:14},lineColor:gold,lineWidth:.5,valign:'middle',overflow:'linebreak'},
    headStyles:{fillColor:black,textColor:cream,fontStyle:'bold',halign:'center',cellPadding:{top:7,bottom:7,left:4,right:4}},
    columnStyles:{0:{cellWidth:38,halign:'center',cellPadding:{top:5,bottom:5,left:3,right:3}},2:{cellWidth:66,halign:'center'},3:{cellWidth:44,halign:'center',cellPadding:{top:5,bottom:5,left:3,right:3}},4:{cellWidth:94,halign:'right'},5:{cellWidth:112,halign:'right'}},
    didParseCell:d=>{if(d.section==='head'&&d.column.index===1){d.cell.styles.halign='left';d.cell.styles.cellPadding={top:7,bottom:7,left:10,right:4}}},
    willDrawPage:d=>{if(d.pageNumber>1)page()}});
  y=doc.lastAutoTable.finalY+12;
  font(9.3);const notes=(s.terms||'').split('\n').map(t=>t.trim()).filter(Boolean).concat(o.notes?['Note: '+o.notes]:[]).map(t=>doc.splitTextToSize(t,290));
  const need=Math.max(88,38+notes.reduce((a,l)=>a+l.length*12+5,0));
  if(y+need>F-4){doc.addPage();page();y=150}else y=Math.min(y+10,F-4-need);
  if(notes.length){art('terms',36*k,y);let ny=y+44;font(9.3);notes.forEach(l=>{doc.text('\u2022',34,ny);doc.text(l,45,ny,{lineHeightFactor:1.28});ny+=l.length*12+5})}
  line(358,y+18,358,y+76);art('thanks',625*k,y+2);font(9.8);doc.text('For Choosing',496,y+64,{align:'center'});font(11);doc.text(s.name||'',496,y+80,{align:'center'});
  const pages=doc.getNumberOfPages();
  if(pages>1)for(let i=1;i<=pages;i++){doc.setPage(i);font(8.5,false,cream);doc.text(`${o.no}   Page ${i} of ${pages}`,W/2,H-16,{align:'center'})}
  return doc;
}
function invoiceHTML(o){
  const s=S.settings, paid=orderPaid(o);
  return `<div class="inv"><table style="width:100%;border:0"><tr><td style="border:0;padding:0;vertical-align:top"><h1>${esc(s.name)}</h1><div>${esc(s.tagline)}</div><div>${esc(s.address)}</div><div>${esc([s.phone,s.email].filter(Boolean).join('  '))}</div>${s.ntn?`<div>NTN ${esc(s.ntn)}</div>`:''}</td>
  <td style="border:0;padding:0;text-align:right;vertical-align:top"><h1 style="color:#1E1B16">Invoice</h1><div>No. ${esc(o.no)}</div><div>${fDate(o.date)}</div><div>${hijri(o.date)}</div><div>${SL[o.status]}</div></td></tr></table>
  <hr style="border:0;border-top:1px solid #9A6A1C;margin:14px 0">
  <div><strong>Bill to:</strong> ${esc(o.clientName)}<br>${esc([o.clientPhone,o.clientCity].filter(Boolean).join(', '))}<br>${esc(o.clientAddress||'')}${o.courier?`<br><strong>Delivery:</strong> ${esc(o.courier)}`:''}</div>
  <table style="margin-top:14px"><thead><tr><th>#</th><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>
  ${o.items.map((i,ix)=>`<tr><td>${ix+1}</td><td>${esc(i.name)}</td><td class="num">${qtyU(i.qty,i.unit)}</td><td class="num">${rate(i.price)} / ${i.unit}</td><td class="num">${money(i.amount)}</td></tr>`).join('')}</tbody></table>
  <div style="margin-left:auto;max-width:300px;margin-top:12px">
  <div class="tot"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount?`<div class="tot"><span>Discount</span><span>-${money(o.discount)}</span></div>`:''}${o.tax?`<div class="tot"><span>${esc(o.taxName)} ${o.taxRate}%</span><span>${money(o.tax)}</span></div>`:''}${o.delivery?`<div class="tot"><span>Delivery</span><span>${money(o.delivery)}</span></div>`:''}
  <div class="tot grand"><span>Total</span><span>${money(o.total)}</span></div><div class="tot"><span>Paid</span><span>${money(paid)}</span></div><div class="tot"><span>Balance due</span><span>${money(o.total-paid)}</span></div></div>
  <p style="margin-top:30px;color:#615A4F;white-space:pre-line">${esc(s.terms)}</p></div>`;
}

/* ---------- Actions ---------- */
const ACT={
  'apply-prices':()=>{const {out}=pricePlan(PRICE_FILE);out.forEach(x=>x.go());PRICE_FILE=null;save();closeModal();render();toast(out.length+' changes saved')},
  'copy-prompt':async el=>{try{await navigator.clipboard.writeText(PROMPTS[+el.dataset.i].p);toast('Copied. Paste it into ChatGPT.')}
    catch(e){getSelection().selectAllChildren(el.previousElementSibling);toast('Press Ctrl+C to copy the selected text.')}},
  'pr-tab':el=>{UI.pr.tab=el.dataset.t;render()},
  go:el=>{UI.view=el.dataset.v;closeModal();render();window.scrollTo(0,0)},
  more:()=>modal('More',`<div class="stack"><div class="small muted">Signed in as ${esc(DB.me())} <button type="button" class="btn ghost sm" data-act="logout">Sign out</button></div>${NAV.filter(n=>!TABS.includes(n[0])).map(([k,l,i])=>`<button type="button" class="res" data-act="go" data-v="${k}" style="justify-content:flex-start;gap:12px"><span style="width:20px;display:inline-flex">${ico(i)}</span><span class="t-name">${l}</span></button>`).join('')}<p class="credit-line">Developed by Khizar Hayat, iTANZ Digital</p></div>`),
  close:closeModal,
  overlay:(el,e)=>{if(e.target===el)closeModal()},
  'confirm-ok':()=>{const f=CONFIRM;CONFIRM=null;closeModal();f&&f()},
  'cat-low':()=>{UI.view='catalog';UI.cat={q:'',type:'',gender:'',stock:'reorder'};render()},
  'product-form':el=>productForm(el.dataset.id),
  'save-product':el=>saveProduct(el.dataset.id),
  'archive-product':el=>{const p=product(el.dataset.id);confirmBox('Remove product',`Remove <strong>${esc(p.name)}</strong> from the catalog? Past invoices keep it.`,'Remove product',()=>{p.active=false;save();render();toast('Product removed')},true)},
  'stock-form':el=>stockForm(el.dataset.id),
  'save-stock':el=>{const p=product(el.dataset.id);const q=num(val('sf-qty'))*num(val('sf-dir'));if(!q){toast('Enter a quantity.');return}
    p.stock=+(p.stock+q).toFixed(6);S.moves.push({id:uid(),productId:p.id,date:today(),qty:q,note:val('sf-note')||(q>0?'Stock added':'Stock removed'),createdAt:new Date().toISOString()});save();closeModal();render();toast('Stock updated')},
  'client-form':el=>clientForm(el.dataset.id,el.dataset.from),
  'save-client':el=>{const id=el.dataset.id;const name=val('cf-name');if(!name){toast('Enter the client name.');return}
    const data={name,contact:val('cf-contact'),phone:val('cf-phone'),city:val('cf-city'),ntn:val('cf-ntn'),address:val('cf-address'),notes:val('cf-notes')};
    let cid=id;if(id)Object.assign(client(id),data);else{cid=uid();S.clients.push(Object.assign({id:cid,createdAt:new Date().toISOString()},data))}
    save();closeModal();if(el.dataset.from==='order'){D.clientId=cid;D.picking=false;D.cq=''}render();toast(id?'Client saved':'Client added')},
  'delete-client':el=>{const c=client(el.dataset.id);confirmBox('Delete client',`Delete <strong>${esc(c.name)}</strong>? This can't be undone.`,'Delete client',()=>{S.clients=S.clients.filter(x=>x.id!==c.id);save();render();toast('Client deleted')},true)},
  'open-client':el=>openClient(el.dataset.id),
  'order-for':el=>{D.clientId=el.dataset.id;D.picking=false;UI.view='neworder';closeModal();render()},
  'pick-client-open':()=>{D.picking=true;D.cq='';$('#client-box').innerHTML=clientBox();const i=$('#cli-q');i&&i.focus()},
  'pick-client':el=>{D.clientId=el.dataset.id;D.picking=false;$('#client-box').innerHTML=clientBox()},
  'add-item':el=>{const p=product(el.dataset.id);let ix=D.items.findIndex(i=>i.productId===p.id);
    const oil=p.type==='oil';
    if(ix<0){D.items.push({productId:p.id,name:p.name,sku:p.sku,type:p.type,unit:oil?'g':p.unit,factor:oil?0.001:1,qty:oil?'':'1',price:p.price?String(oil?r3(p.price/1000):p.price):'',cost:oil?(p.cost||0)/1000:p.cost||0});ix=D.items.length-1}
    const q=$('#prod-q');q.value='';$('#prod-results').innerHTML='';$('#cart').innerHTML=cartHTML();$('#totals').innerHTML=totalsHTML();$('#top-actions').innerHTML=topActions('neworder');
    const qi=document.querySelector(`[data-in="line"][data-f="qty"][data-i="${ix}"]`);if(qi){qi.focus();qi.select()}},
  'add-custom':el=>{const n=el.dataset.n;D.items.push({productId:null,custom:true,name:n==='Other item'?'':n,sku:'',type:'other',unit:'pcs',factor:1,qty:'1',price:'',cost:0});
    $('#cart').innerHTML=cartHTML();$('#totals').innerHTML=totalsHTML();$('#top-actions').innerHTML=topActions('neworder');
    const q=document.querySelector(`[data-in="line"][data-f="${n==='Other item'?'name':'price'}"][data-i="${D.items.length-1}"]`);if(q)q.focus()},
  'set-qty':el=>{D.items[+el.dataset.i].qty=el.dataset.q;$('#cart').innerHTML=cartHTML();$('#totals').innerHTML=totalsHTML()},
  sale:el=>{const s=el.dataset.s;if(s===D.sale)return;const drop=D.items.filter(i=>{const p=product(i.productId);return p&&!forSale(p,s)});
    const go=()=>{D.items=D.items.filter(i=>!drop.includes(i));D.sale=s;render()};
    if(drop.length)confirmBox('Switch to '+SALE[s].toLowerCase(),`${drop.map(i=>esc(i.name)).join(', ')} can't be sold as ${SALE[s].toLowerCase()} and will be removed from this order.`,'Switch',go);else go()},
  'rm-item':el=>{D.items.splice(+el.dataset.i,1);$('#cart').innerHTML=cartHTML();$('#totals').innerHTML=totalsHTML();$('#top-actions').innerHTML=topActions('neworder')},
  'clear-draft':()=>confirmBox('Clear order','Remove all items and start a new order?','Clear order',()=>{D=newDraft();render()}),
  'create-order':createOrder,
  'open-order':el=>openOrder(el.dataset.id),
  advance:el=>{const o=orderById(el.dataset.id);const n=STATUSES[STATUSES.indexOf(o.status)+1];if(!n)return;o.status=n;o.history.push({status:n,at:new Date().toISOString()});save();render();openOrder(o.id);toast('Marked '+SL[n].toLowerCase())},
  'cancel-order':el=>{const o=orderById(el.dataset.id);const paid=orderPaid(o);
    confirmBox('Cancel order',`Cancel invoice <strong>${esc(o.no)}</strong>? Its stock goes back to the catalog.${paid?` The ${money(paid)} already paid stays on the client's account as credit.`:''}`,'Cancel order',()=>{
      if(o.status==='cancelled')return;
      const now=new Date().toISOString();o.items.forEach(i=>{const p=product(i.productId);if(p&&i.stockQty){p.stock=+(p.stock+i.stockQty).toFixed(6);S.moves.push({id:uid(),productId:p.id,date:today(),qty:i.stockQty,note:'Returned from cancelled '+o.no,createdAt:now})}});
      o.status='cancelled';o.history.push({status:'cancelled',at:now});save();render();openOrder(o.id);toast('Order cancelled')},true)},
  'pay-form':el=>payForm(el.dataset.order,el.dataset.client),
  'save-pay':el=>{const amt=r0(num(val('py-amt')));if(amt<=0){toast('Enter an amount above zero.');return}
    const oid=el.dataset.order||null;S.payments.push({id:uid(),orderId:oid,clientId:el.dataset.client,amount:amt,method:val('py-method'),ref:val('py-ref'),date:val('py-date')||today(),createdAt:new Date().toISOString()});
    save();closeModal();render();if(oid)openOrder(oid);else openClient(el.dataset.client);toast('Payment recorded')},
  'payment-view':el=>paymentView(el.dataset.id),
  'delete-pay':el=>confirmBox('Delete payment','Delete this payment? The client\'s balance will go back up.','Delete payment',()=>{S.payments=S.payments.filter(p=>p.id!==el.dataset.id);save();render();toast('Payment deleted')},true),
  'expense-form':el=>expenseForm(el.dataset.id),
  'save-expense':el=>{const amt=r0(num(val('ex-amt')));if(amt<=0){toast('Enter an amount above zero.');return}
    const data={date:val('ex-date')||today(),amount:amt,category:val('ex-cat'),method:val('ex-method'),note:val('ex-note')};
    if(el.dataset.id)Object.assign(S.expenses.find(x=>x.id===el.dataset.id),data);else S.expenses.push(Object.assign({id:uid(),createdAt:new Date().toISOString()},data));
    save();closeModal();render();toast(el.dataset.id?'Expense saved':'Expense added')},
  'delete-expense':el=>confirmBox('Delete expense','Delete this expense?','Delete expense',()=>{S.expenses=S.expenses.filter(x=>x.id!==el.dataset.id);save();render();toast('Expense deleted')},true),
  'led-p':el=>{UI.led.period=el.dataset.p;render()},
  'rep-p':el=>{UI.rep.period=el.dataset.p;render()},
  export:el=>exportReport(el.dataset.r),
  pdf:async el=>{const o=orderById(el.dataset.id);if(!window.jspdf){toast('The PDF tool did not load. Check the connection or use Print.');return}
    const doc=buildPdf(o);await saveFile(`${o.no}-${(o.clientName||'invoice').replace(/[^\w-]+/g,'-').slice(0,40)}.pdf`,doc.output('blob'))},
  print:el=>{const o=orderById(el.dataset.id);if(window.jspdf){const doc=buildPdf(o);doc.autoPrint();const u=URL.createObjectURL(doc.output('blob'));if(window.open(u)){setTimeout(()=>URL.revokeObjectURL(u),60000);return}URL.revokeObjectURL(u)}
    $('#print-area').innerHTML=invoiceHTML(o);setTimeout(()=>window.print(),50)},
  backup:async()=>{try{const moves=await DB.allMoves();await saveFile(`khb-softpro-hoc-backup-${today()}.json`,JSON.stringify(Object.assign({},S,{moves}),null,1))}catch(e){console.error(e);toast('Could not make the backup. Check the internet and try again.')}},
  login:()=>{$('#gate-msg').textContent='';DB.login().catch(e=>{console.error(e);if(!['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code))$('#gate-msg').textContent=e.code==='auth/popup-blocked'?'The browser blocked the Google window. Allow pop-ups for this site and try again.':e.code==='auth/operation-not-allowed'||e.code==='auth/configuration-not-found'?'Google sign-in is not turned on in Firebase yet.':'Could not sign in. Check the internet and try again.'})},
  logout:()=>{const go=()=>DB.logout();if(D.items.length)confirmBox('Sign out','The order you are writing will be lost.','Sign out',go);else go()}
};
const INP={
  'pr-q':el=>{UI.pr.q=el.value;$('#pr-list').innerHTML=priceRows()},
  'cat-q':el=>{UI.cat.q=el.value;$('#cat-list').innerHTML=catList()},
  'ord-q':el=>{UI.ord.q=el.value;$('#ord-list').innerHTML=ordList()},
  'cli-search':el=>{UI.cli.q=el.value;$('#cli-list').innerHTML=cliList()},
  'cli-q':el=>{D.cq=el.value;const q=D.cq.toLowerCase();$('#cli-results').innerHTML=cliResults(S.clients.filter(c=>!q||[c.name,c.contact,c.phone,c.city].join(' ').toLowerCase().includes(q)).slice(0,8))},
  'prod-q':el=>{$('#prod-results').innerHTML=prodResults(el.value)},
  line:el=>{const i=D.items[+el.dataset.i];if(!i)return;i[el.dataset.f]=el.value;$('#lt-'+el.dataset.i).textContent=money(num(i.qty)*num(i.price));$('#lw-'+el.dataset.i).textContent=lineWarn(i);const kg=$('#kg-'+el.dataset.i);if(kg)kg.textContent=money(num(i.price)*1000);$('#totals').innerHTML=totalsHTML()},
  d:el=>{D[el.dataset.f]=el.value;if($('#totals'))$('#totals').innerHTML=totalsHTML()}
};
const CHG={
  'oil-price':el=>{const p=product(el.dataset.id),v=num(el.value);if(v<=0){toast('Enter a rate above zero.');el.value=p.price;return}
    p.price=v;save();const c=el.closest('tr').children;c[2].textContent=rate(v/1000);GRAMS.slice(0,5).forEach((g,i)=>c[3+i].textContent=money(v*g/1000));toast(p.name+' rate saved')},
  'perf-price':el=>{const n=el.dataset.n,s=+el.dataset.s,x=perfumeNamed(n,s),v=r0(num(el.value));
    if(v<=0){if(el.value.trim()){toast('Enter a price above zero.');el.value=x?x.price:'';return}if(x){x.active=false;save();toast(x.name+' price removed')}return}
    setPerfume(n,s,v);save();toast(`${n} ${s} ml saved`)},
  'cat-f':el=>{UI.cat[el.dataset.k]=el.value;$('#cat-list').innerHTML=catList()},
  'ord-f':el=>{UI.ord[el.dataset.k]=el.value;$('#ord-list').innerHTML=ordList()},
  d:el=>{D[el.dataset.f]=el.value},
  'pf-type':el=>{const u=TYPES[el.value].unit;$('#pf-unit').value=u;$('#pf-u1').textContent=u},
  set:el=>{const k=el.dataset.k;let v=el.value;if(k==='theme'){localStorage.setItem('hoc-theme',v);applyTheme();return}if(k==='taxRate')v=Math.max(0,num(v));if(k==='hijriOffset')v=parseInt(v,10)||0;
    S.settings[k]=v;save();if(k==='hijriOffset'||k==='prefix')render();toast('Setting saved')},
  'set-bool':el=>{S.settings[el.dataset.k]=el.checked;save();toast(el.checked?'Tax will be added to new invoices':'Tax turned off for new invoices')},
  'led-range':el=>{UI.led[el.dataset.k]=el.value;render()},
  'rep-range':el=>{UI.rep[el.dataset.k]=el.value;render()}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const fn=ACT[el.dataset.act];if(fn)fn(el,e)});
document.addEventListener('input',e=>{const el=e.target.closest('[data-in]');if(el&&INP[el.dataset.in])INP[el.dataset.in](el,e)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-ch]');if(el&&CHG[el.dataset.ch])CHG[el.dataset.ch](el,e)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#modal-root').innerHTML)closeModal();
  if(e.key==='Enter'&&e.target.id==='prod-q'){const f=$('#prod-results [data-act="add-item"]');if(f){e.preventDefault();f.click()}}
  if(e.key==='Enter'&&e.target.id==='cli-q'){const f=$('#cli-results [data-act="pick-client"]');if(f){e.preventDefault();f.click()}}
});
window.addEventListener('afterprint',()=>{$('#print-area').innerHTML=''});

document.addEventListener('focusout',()=>{if(DIRTY)setTimeout(refresh,50)});

/* ---------- Live updates and sign-in ---------- */
/* Someone else changed something: redraw, unless this person is typing, writing an order or has a window open. */
function refresh(){
  const a=document.activeElement, typing=a&&a.closest&&a.closest('#view')&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName);
  // In a search box only the list below it is redrawn, so the cursor stays put.
  if(typing&&['cat-q','ord-q','cli-search','pr-q','prod-q'].includes(a.dataset.in)&&!$('#modal-root').innerHTML){INP[a.dataset.in](a);return}
  if(typing||UI.view==='neworder'||$('#modal-root').innerHTML){DIRTY=true;return}
  render();
}
function gate(html){READY=false;closeModal();document.body.classList.add('gated');$('#gate').innerHTML=`<div class="gate-card"><img class="logo" src="logo.png" alt="HOC" width="436" height="382"><h1>KHB Softpro</h1>${html}<p id="gate-msg" class="warn-txt" role="alert"></p><p class="credit-line">Developed by Khizar Hayat, iTANZ Digital</p></div>`}
const loginGate=()=>gate(`<p class="muted">Sign in with your Google account to manage the store.</p><button type="button" class="btn primary" data-act="login">Sign in with Google</button>`);
const outBtn='<button type="button" class="btn" data-act="logout">Use another account</button>';
function open(){document.body.classList.remove('gated');$('#gate').innerHTML='';READY=true;$('#who').textContent=DB.me();render()}
function begin(){
  gate('<p class="muted">Loading your store...</p>');
  DB.start(S,{onReady:has=>has?open():gate(`<p class="muted">The database is empty. Choose the starting data file, or a backup, to load it.</p><input class="input" type="file" accept=".json,application/json" id="import-file" aria-label="Data file">`),
    onChange:()=>refresh(),
    onError:e=>{console.error(e);DB.stop();gate(e.code==='permission-denied'?`<p><strong>${esc(DB.me())}</strong> does not have access to this store.</p>${outBtn}`:`<p>Could not load the store. Check the internet, then reload this page.</p>${outBtn}`)}});
}
document.addEventListener('change',async e=>{
  if(e.target.id!=='price-file'||!e.target.files[0])return;
  const f=e.target;try{PRICE_FILE=JSON.parse(await f.files[0].text());pricePreview()}catch(err){console.error(err);PRICE_FILE=null;toast(err instanceof SyntaxError?'This file could not be read.':err.message)}
  f.value='';
});
document.addEventListener('change',async e=>{
  if(e.target.id!=='import-file'||!e.target.files[0])return;
  const f=e.target;f.disabled=true;$('#gate-msg').textContent='Loading, please wait...';
  try{await DB.importData(JSON.parse(await f.files[0].text()));begin()}
  catch(err){console.error(err);f.disabled=false;f.value='';$('#gate-msg').textContent=err instanceof SyntaxError?'This file could not be read.':err.code?'Could not load the data. Check the internet and try again.':err.message}
});
const net=()=>{$('#offline').hidden=navigator.onLine};
window.addEventListener('online',net);window.addEventListener('offline',net);net();
window.addEventListener('beforeunload',e=>{if(DB.pendingWrites()||(READY&&D.items.length))e.preventDefault()});
applyTheme();gate('<p class="muted">Loading...</p>');
DB.watchUser(u=>{D=newDraft();UI.view='dashboard';if(u)begin();else{DB.stop();loginGate()}});
