// Shared data layer: keeps the in-memory state S in step with Firestore.
import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithCredential,signOut,onAuthStateChanged,connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore,connectFirestoreEmulator,collection,doc,onSnapshot,writeBatch,runTransaction,increment,query,where,orderBy,limit,getDocs,getDocFromServer} from 'firebase/firestore';
import {config} from './config.js';

const app=initializeApp(config), auth=getAuth(app), db=initializeFirestore(app,{ignoreUndefinedProperties:true});
if(EMU){
  connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8085);
  window.__login=email=>signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:email,email,email_verified:true})));
}
export const LISTS=['products','clients','orders','payments','expenses'];
const clone=v=>JSON.parse(JSON.stringify(v));
const stable=v=>Array.isArray(v)?'['+v.map(stable).join()+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join()+'}':JSON.stringify(v)??'null';
let base={}, stops=[], pending=0;
export const pendingWrites=()=>pending;
export const me=()=>auth.currentUser?auth.currentUser.email:'';

export function login(){const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return signInWithPopup(auth,p)}
export const logout=()=>signOut(auth);
export const watchUser=fn=>onAuthStateChanged(auth,fn);

export function stop(){stops.forEach(f=>f());stops=[]}
/* Load everything, then keep it live. onReady(true|false): false means the database is still empty. */
export function start(S,{onReady,onChange,onError}){
  stop();base={settings:null};const waiting=new Set([...LISTS,'settings']);let ready=false;
  const done=k=>{waiting.delete(k);if(!waiting.size&&!ready){ready=true;onReady(!!base.settings)}};
  LISTS.forEach(c=>{base[c]={};S[c].length=0;
    stops.push(onSnapshot(collection(db,c),{includeMetadataChanges:true},snap=>{
      let changed=false;
      snap.docChanges().forEach(ch=>{
        const id=ch.doc.id, list=S[c], ix=list.findIndex(x=>x.id===id);
        if(ch.type==='removed'){delete base[c][id];if(ix>=0){list.splice(ix,1);changed=true}return}
        const data=Object.assign({id},ch.doc.data());base[c][id]=clone(data);
        if(ix<0){list.push(data);changed=true}
        // Same object is kept, so open forms never point at an old copy.
        else if(stable(list[ix])!==stable(data)){const o=list[ix];Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,data);changed=true}
      });
      if(ready){if(changed)onChange()}else if(!snap.metadata.fromCache)done(c);
    },onError))});
  stops.push(onSnapshot(doc(db,'settings','main'),{includeMetadataChanges:true},snap=>{
    if(snap.exists()){const d=snap.data(), changed=stable(S.settings)!==stable(d);base.settings=clone(d);S.settings=d;if(ready&&changed)onChange(true)}
    if(!snap.metadata.fromCache)done('settings');
  },onError));
}

/* Write only what changed since the last save. Stock goes up or down by the difference,
   so two people selling the same oil at once both count. */
export function push(S){
  const ops=[], by=me();
  LISTS.forEach(c=>{
    const seen=new Set();
    S[c].forEach(x=>{
      seen.add(x.id);const old=base[c][x.id], ref=doc(db,c,x.id);
      if(!old){x.by=by;const d=clone(x);delete d.id;ops.push(b=>b.set(ref,d));base[c][x.id]=clone(x);return}
      const up={};
      Object.keys(x).forEach(k=>{if(k==='id'||stable(x[k])===stable(old[k]))return;
        up[k]=c==='products'&&k==='stock'&&typeof x[k]==='number'&&typeof old[k]==='number'?increment(+(x[k]-old[k]).toFixed(6)):clone(x[k]??null)});
      if(Object.keys(up).length){ops.push(b=>b.update(ref,up));base[c][x.id]=clone(x)}
    });
    Object.keys(base[c]).forEach(id=>{if(!seen.has(id)){const ref=doc(db,c,id);ops.push(b=>b.delete(ref));delete base[c][id]}});
  });
  S.moves.splice(0).forEach(m=>{const {id,...d}=clone(m);d.by=by;ops.push(b=>b.set(doc(db,'moves',id),d))});
  const set={};Object.keys(S.settings).forEach(k=>{if(stable(S.settings[k])!==stable(base.settings[k]))set[k]=S.settings[k]});
  if(Object.keys(set).length){ops.push(b=>b.update(doc(db,'settings','main'),set));base.settings=clone(S.settings)}
  if(!ops.length)return Promise.resolve();
  const b=writeBatch(db);ops.forEach(f=>f(b));pending++;
  return b.commit().finally(()=>{pending--});
}

/* One shared counter per day, taken in a transaction, so no two invoices get the same number. */
export function reserveNumber(prefix,atLeast){
  const ref=doc(db,'counters',encodeURIComponent(prefix));
  return runTransaction(db,async t=>{const s=await t.get(ref);const n=Math.max(s.exists()?s.data().n:0,atLeast-1)+1;t.set(ref,{n});return n});
}
export async function stockHistory(productId){
  const s=await getDocs(query(collection(db,'moves'),where('productId','==',productId),orderBy('createdAt','desc'),limit(6)));
  return s.docs.map(d=>d.data());
}
export async function allMoves(){return (await getDocs(collection(db,'moves'))).docs.map(d=>Object.assign({id:d.id},d.data()))}

/* Load a backup or the starting data. Only allowed while the database is empty. */
export async function importData(d){
  if(!d||d.v!==1||!d.settings||!LISTS.every(c=>Array.isArray(d[c]))||!d.clients.some(c=>c.id==='walkin'))throw new Error('This is not a KHB Softpro backup file.');
  if((await getDocFromServer(doc(db,'settings','main'))).exists())throw new Error('The database already has data.');
  const rows=[...LISTS,'moves'].flatMap(c=>(d[c]||[]).map(x=>{const {id,...r}=clone(x);return [c,id,r]}));
  for(let i=0;i<rows.length;i+=400){const b=writeBatch(db);rows.slice(i,i+400).forEach(([c,id,r])=>b.set(doc(db,c,id),r));await b.commit()}
  const b=writeBatch(db);b.set(doc(db,'settings','main'),clone(d.settings));await b.commit();
}
