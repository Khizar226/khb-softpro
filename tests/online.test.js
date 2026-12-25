// Runs the real screens against the local Firebase emulator with several people signed in.
const {chromium}=require('playwright-core'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const dir=process.argv[2],seed=path.join(__dirname,'fixtures/old-data.json');
setTimeout(()=>{console.error('Test took too long');process.exit(1)},75000).unref();
let dump=async()=>{};
(async()=>{
const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});fs.createReadStream(f).pipe(r)}).listen(5055);
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});const errs=[],logs=[];
const user=async(email,vp)=>{const c=await b.newContext({viewport:vp||{width:1280,height:850},acceptDownloads:true}),p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errs.push(email+': '+e.message));p.on('dialog',d=>d.accept());pages.push([email,p]);p.on('console',m=>m.type()==='error'&&logs.push(email+': '+m.text()));await p.goto('http://localhost:5055/');await p.waitForSelector('[data-act=login]');await p.evaluate(e=>window.__login(e),email);return p};
const go=(p,v)=>p.click(`#rail-nav [data-v=${v}]`),L=(p,f,i,v)=>p.fill(`[data-in=line][data-f=${f}][data-i="${i}"]`,v),add=async(p,q)=>{await p.fill('#prod-q',q);await p.click('#prod-results [data-act=add-item]')};
const title=p=>p.waitForSelector('#m-title:has-text("Invoice HC-")').then(e=>e.textContent()),esc=p=>p.keyboard.press('Escape');
const pages=[];dump=async()=>{console.log(logs.slice(-6).join('\n').slice(0,1200));for(const [e,p] of pages)console.log(e,'|',(await p.evaluate(()=>document.body.innerText).catch(()=>'')).replace(/\s+/g,' ').slice(0,250))};const step=s=>console.log('ok',s);
// a stranger is refused, before and after there is data
let x=await user('stranger@example.com');await x.waitForSelector('text=does not have access');step('stranger blocked');
const A=await user('owner@example.com');await A.setInputFiles('#import-file',seed);await A.waitForSelector('.stats');assert(await A.evaluate(()=>{const i=document.querySelector('.mark .logo');return i.complete&&i.naturalWidth>0&&document.querySelector('.credit').getBoundingClientRect().bottom<=innerHeight}));assert(await A.evaluate(()=>[...document.querySelectorAll('.panel')].every(e=>e.scrollWidth<=e.clientWidth)),'panel overflow');if(process.env.SHOTS)await A.screenshot({path:process.env.SHOTS+'/d.png'});step('starting data, logo and credit');
const B=await user('admin@example.com');await B.waitForSelector('.stats');
await go(A,'prices');assert.match(await A.textContent('#pr-list'),/12 fragrances/);step('both see the oils');
// price change reaches the other person
await go(B,'catalog');await B.fill('[data-in=cat-q]','cedar rain');await B.evaluate(()=>document.activeElement.blur());
await A.fill('[data-in=pr-q]','cedar rain');await A.fill('[data-ch=oil-price]','21500');await A.keyboard.press('Tab');await B.waitForSelector('#cat-list:has-text("Rs 21,500")');step('price syncs live');
// stock 2 kg, both sell 250 g at the same moment
await go(A,'catalog');await A.fill('[data-in=cat-q]','cedar rain');await A.click('[data-act=stock-form]');await A.fill('#sf-qty','2');await A.click('[data-act=save-stock]');
await B.waitForSelector('#cat-list:has-text("2 kg")');
for(const p of [A,B]){await go(p,'neworder');await add(p,'cedar rain');await L(p,'qty',0,'250');await p.fill('[data-f=payNow]','500')}
await Promise.all([A.click('[data-act=create-order]'),B.click('[data-act=create-order]')]);const nos=(await Promise.all([title(A),title(B)])).sort();
assert.notEqual(nos[0],nos[1]);assert.match(nos[0],/-01$/);assert.match(nos[1],/-02$/);step('unique invoice numbers '+nos.join(' / '));
await esc(A);await esc(B);await go(A,'catalog');await A.fill('[data-in=cat-q]','cedar rain');await A.waitForSelector('#cat-list:has-text("1.5 kg")');step('stock counts both sales');
// cancel returns stock, history is kept
await go(B,'orders');await B.click('#ord-list [data-act=open-order]');await B.click('[data-act=cancel-order]');await B.click('[data-act=confirm-ok]');await A.waitForSelector('#cat-list:has-text("1.75 kg")');step('cancel returns stock');
await esc(B);await A.click('#cat-list [data-act=product-form]');await A.waitForSelector('#pf-moves:has-text("Returned from cancelled")');await esc(A);step('stock history');
// client, order, later payment, seen by the other
await go(A,'clients');await A.click('[data-act=client-form]');await A.fill('#cf-name','Test Shop');await A.click('[data-act=save-client]');await A.waitForSelector('text=Test Shop');
await go(B,'neworder');await B.click('[data-act=pick-client-open]');await B.fill('#cli-q','test shop');await B.click('#cli-results [data-act=pick-client]');await B.click('[data-act=sale][data-s=retail]');await add(B,'amber dusk');await L(B,'qty',0,'2');await B.click('[data-act=create-order]');const no=await title(B);
const [d]=await Promise.all([B.waitForEvent('download'),B.click('[data-act=pdf]')]);assert.match(d.suggestedFilename(),/^HC-.*\.pdf$/);step('PDF download');
await B.click('[data-act=pay-form]');await B.fill('#py-amt','1500');await B.click('[data-act=save-pay]');await esc(B);
await A.waitForSelector('#view tr:has-text("Test Shop"):has-text("2,980")');step('client balance syncs');
// reload keeps everything
await A.reload();await A.waitForSelector('.stats');await go(A,'orders');assert.equal(await A.locator('#ord-list [data-act=open-order]').count(),3);step('survives reload');
await go(A,'settings');const [bk]=await Promise.all([A.waitForEvent('download'),A.click('[data-act=backup]')]);const bj=JSON.parse(fs.readFileSync(await bk.path(),'utf8'));assert.equal(bj.orders.length,3);assert(bj.moves.length>=4);step('backup');
for(const v of ['dashboard','ledger','reports','clients'])await go(A,v);
await A.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:5055'});await go(A,'guide');assert.equal(await A.locator('.guide details').count(),13);await A.click('summary:text-is("New invoice")');if(process.env.SHOTS)await A.screenshot({path:process.env.SHOTS+'/g.png',fullPage:true});await A.click('[data-act=copy-prompt][data-i="0"]');await A.waitForSelector('#toast:has-text("Copied")');assert.match(await A.evaluate(()=>navigator.clipboard.readText()),/Job: create one invoice/);step('guide and copy');
// phone
const M=await user('admin@example.com',{width:390,height:800});await M.waitForSelector('.stats');await M.click('[data-act=more]');await M.waitForSelector('text=Signed in as');await M.waitForSelector('text=Developed by Khizar Hayat, iTANZ Digital');if(process.env.SHOTS)await M.screenshot({path:process.env.SHOTS+'/m.png'});assert((await M.evaluate(()=>document.documentElement.scrollWidth))<=390);await M.click('#modal-root [data-v=guide]');await M.click('summary:text-is("New invoice")');assert((await M.evaluate(()=>document.documentElement.scrollWidth))<=390);step('phone layout and guide');
// price file: preview, save, sync, retail names, then nothing left to change
await go(A,'prices');await A.setInputFiles('#price-file',path.join(__dirname,'fixtures/price-update.json'));await A.waitForSelector('.modal:has-text("12 new, 1 changed, 1 removed, 11 already correct")');await A.click('[data-act=apply-prices]');
await A.click('[data-act=pr-tab][data-t=perfume]');await A.fill('[data-in=pr-q]','moonlit');assert.equal(await A.inputValue('[data-ch=perf-price][data-n="Moonlit"][data-s="50"]'),'1990');assert.equal(await A.inputValue('[data-ch=perf-price][data-n="Moonlit"][data-s="100"]'),'3790');
await A.fill('[data-in=pr-q]','');assert.equal(await A.locator('#pr-list tbody tr').count(),10);if(process.env.SHOTS)await A.screenshot({path:process.env.SHOTS+'/pr.png'});
await go(B,'neworder');await B.click('[data-act=sale][data-s=retail]');await B.fill('#prod-q','velvet hour');await B.waitForSelector('#prod-results:has-text("Rs 2,240")');await B.fill('#prod-q','moonlit');assert.equal(await B.locator('#prod-results [data-act=add-item]').count(),2);await B.click('#prod-results >> text=Moonlit 100 ml');await L(B,'qty',0,'2');assert.equal(await B.textContent('#lt-0'),'Rs 7,580');
await A.setInputFiles('#price-file',path.join(__dirname,'fixtures/price-update.json'));await A.waitForSelector('.modal:has-text("0 removed, 24 already correct")');assert.equal(await A.locator('[data-act=apply-prices]').count(),0);await esc(A);
await A.fill('[data-ch=perf-price][data-n="Moonlit"][data-s="50"]','1995');await A.keyboard.press('Tab');await A.setInputFiles('#price-file',seed);await A.waitForSelector('#toast:has-text("not a price update file")');
const nf=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/price-update.json'),'utf8')),wrong=JSON.parse(JSON.stringify(nf));wrong.perfumes.forEach(p=>{if(p.was){p.name=p.was;delete p.was}});const up=o=>A.setInputFiles('#price-file',{name:'p.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(o))});
await up(wrong);await A.click('[data-act=apply-prices]');await up(nf);await A.waitForSelector('.modal:has-text("0 new, 1 changed, 0 removed, 23 already correct")');await A.click('[data-act=apply-prices]');await A.fill('[data-in=pr-q]','saff');assert.equal(await A.locator('#pr-list tbody tr').count(),1);assert.equal(await A.inputValue('[data-n="Saffron Veil"][data-s="50"]'),'2090');
await A.fill('[data-in=pr-q]','amber dusk');await A.waitForSelector('#pr-list:has-text("No fragrance matches")');await A.click('[data-act=pr-tab][data-t=oil]');assert.equal(await A.locator('#pr-list tbody tr').count(),1);
await go(A,'orders');assert.match(await A.textContent('#ord-list'),/Test Shop/);
const F=await user('admin@example.com');await F.waitForSelector('.stats');step('price file replaces the old list');
// direct attacks on the database, bypassing the screens
const FS='http://127.0.0.1:8085/v1/projects/demo-store/databases/(default)/documents/',AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:';
const post=(u,o)=>fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(r=>r.json());
const idp=(email,v=true)=>post(AU+'signInWithIdp?key=demo',{postBody:'providerId=google.com&id_token='+encodeURIComponent(JSON.stringify({sub:email+v,email,email_verified:v})),requestUri:'http://localhost',returnSecureToken:true}).then(r=>r.idToken);
const hit=(t,p,o={})=>fetch(FS+p,{...o,headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})}}).then(r=>r.status);
const pw=(await post(AU+'signUp?key=demo',{email:'owner2@example.com',password:'secret123',returnSecureToken:true})).idToken;
assert.equal(await hit(null,'products'),403);assert.equal(await hit(await idp('stranger@example.com'),'products'),403);assert.equal(await hit(pw,'products'),403);
const ok=await idp('admin@example.com');assert.equal(await hit(ok,'products'),200);
const oid=bj.orders[0].id;assert.equal(await hit(ok,`orders/${oid}?updateMask.fieldPaths=total`,{method:'PATCH',body:JSON.stringify({fields:{total:{integerValue:'1'}}})}),403);
assert.equal(await hit(ok,'orders/'+oid,{method:'DELETE'}),403);assert.equal(await hit(ok,'secrets/x'),403);step('database rules');
await A.click('.rail [data-act=logout]');await A.waitForSelector('[data-act=login]');if(process.env.SHOTS)await A.screenshot({path:process.env.SHOTS+'/l.png'});step('sign out');
assert.deepEqual(errs,[]);console.log('ONLINE PASS');await Promise.race([b.close(),new Promise(r=>setTimeout(r,4000))]);process.exit(0)})().catch(async e=>{console.error(e);await dump();process.exit(1)});
