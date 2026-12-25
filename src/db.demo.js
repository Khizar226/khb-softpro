// Demo data layer: same functions as db.js, but everything stays in this browser. No server and no sign-in.
import sample from './sample-data.json';
const KEY='khb-softpro-demo-v1', USER={email:'demo@example.com'}, clone=v=>JSON.parse(JSON.stringify(v));
export const LISTS=['products','clients','orders','payments','expenses'];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

/* Invented clients and two weeks of sales, dated back from today so the dashboard is never empty. */
function seed(){
  const d=clone(sample), now=new Date(), at=n=>{const x=new Date(now);x.setDate(x.getDate()-n);return x};
  [['c1','Demo Perfume Corner','Ali','0300 0000001','Lahore'],['c2','Sample Scents','Sara','0300 0000002','Multan'],['c3','Example Traders','Bilal','0300 0000003','Quetta']]
    .forEach(([id,name,contact,phone,city])=>d.clients.push({id,name,contact,phone,city,address:'',ntn:'',notes:'Invented client.',createdAt:at(20).toISOString()}));
  const oils=d.products.filter(p=>p.type==='oil'), perf=d.products.filter(p=>p.type==='finished'), used={};
  oils.forEach((p,i)=>{p.stock=[4.2,.6,2.5,3,1.8,5][i%6];p.reorder=1;p.cost=Math.round(p.price*.7)});perf.forEach((p,i)=>{p.stock=[24,18,3,30][i%4];p.reorder=5;p.cost=Math.round(p.price*.55)});
  [13,12,11,10,9,8,7,6,5,4,3,2,1,1,0,0].forEach((n,i)=>{
    const date=ymd(at(n)), retail=i%3===1, c=retail?d.clients[0]:d.clients[1+i%3], created=at(n);created.setHours(0,i,0,0);
    const pick=retail?[[perf[i%perf.length],1+i%2],[perf[(i+5)%perf.length],1]]:[[oils[i%oils.length],[50,100,250][i%3]],[oils[(i+4)%oils.length],[100,25,50][i%3]]];
    const items=pick.map(([p,qty])=>{const g=p.type==='oil', price=g?p.price/1000:p.price;return {productId:p.id,name:p.name,sku:p.sku,type:p.type,unit:g?'g':'pcs',qty,price,cost:g?p.cost/1000:p.cost,stockQty:g?qty/1000:qty,amount:Math.round(qty*price)}});
    const subtotal=items.reduce((a,x)=>a+x.amount,0), delivery=retail?0:300, total=subtotal+delivery, k=date.slice(0,4)+'-'+date.slice(5,7)+date.slice(8);used[k]=(used[k]||0)+1;
    const status=n>6?'delivered':n>3?'dispatched':n>1?'packed':n?'confirmed':'pending', id='demo-'+i;
    d.orders.push({id,no:`HC-${k}-${String(used[k]).padStart(2,'0')}`,sale:retail?'retail':'wholesale',date,clientId:c.id,clientName:c.walkin?'Walk-in customer':c.name,clientPhone:c.phone,clientCity:c.city,clientAddress:'',clientNtn:'',items,courier:'',notes:'',status,history:[{status,at:created.toISOString()}],createdAt:created.toISOString(),by:USER.email,subtotal,discount:0,taxRate:0,taxName:'Sales tax',tax:0,delivery,total});
    const amount=retail||i%4?total:Math.round(total/2);d.payments.push({id:'pay-'+i,orderId:id,clientId:c.id,amount,method:retail?'Cash':'Bank transfer',ref:'',date,createdAt:created.toISOString()});
  });
  [['Rent',45000,12],['Courier and delivery',3200,5],['Packaging',8600,3]].forEach(([category,amount,n],i)=>d.expenses.push({id:'ex-'+i,date:ymd(at(n)),amount,category,method:'Cash',note:'Sample expense',createdAt:at(n).toISOString()}));
  return d;
}
let data, listener=()=>{};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){console.warn('Demo changes could not be saved in this browser.')}};
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v===1)return d}catch(e){}return seed()}

export const pendingWrites=()=>0;
export const me=()=>USER.email;
export const login=async()=>listener(USER);
export const logout=async()=>listener(null);
export function watchUser(fn){listener=fn;setTimeout(()=>fn(USER),0)}
export function stop(){}
export function start(S,{onReady}){data=load();LISTS.forEach(c=>S[c].splice(0,S[c].length,...clone(data[c])));S.settings=clone(data.settings);onReady(true)}
export async function push(S){
  LISTS.forEach(c=>{const old=new Set(data[c].map(x=>x.id));S[c].forEach(x=>{if(!old.has(x.id))x.by=USER.email});data[c]=clone(S[c])});
  data.settings=clone(S.settings);data.moves.push(...S.moves.splice(0));store();
}
export async function reserveNumber(prefix,atLeast){return atLeast}
export async function stockHistory(id){return data.moves.filter(m=>m.productId===id).slice(-6).reverse()}
export async function allMoves(){return clone(data.moves)}
export async function importData(){throw new Error('Loading a backup is turned off in the demo.')}

document.body.insertAdjacentHTML('afterbegin','<div class="demo-bar">Demo with invented data. Changes stay in this browser. <button type="button" id="demo-reset">Reset demo</button></div>');
document.getElementById('demo-reset').addEventListener('click',()=>{if(confirm('Reset the demo to its original sample data?')){localStorage.removeItem(KEY);location.reload()}});
