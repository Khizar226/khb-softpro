// npm run test:demo: opens the built demo and makes a sale. Set SHOTS to a folder to save screenshots.
const {chromium}=require('playwright-core'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const dir=path.join(__dirname,'../docs'),shots=process.env.SHOTS;setTimeout(()=>{console.error('Test took too long');process.exit(1)},50000).unref();
(async()=>{
const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':'text/html'});fs.createReadStream(f).pipe(r)}).listen(5066);
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'}),c=await b.newContext({viewport:{width:1280,height:850},acceptDownloads:true}),p=await c.newPage(),errs=[],hosts=new Set();p.setDefaultTimeout(8000);
p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());p.on('request',r=>{if(/^http/.test(r.url()))hosts.add(new URL(r.url()).host)});
const go=v=>p.click(`#rail-nav [data-v=${v}]`),shot=async n=>{if(shots){await p.waitForTimeout(2700);await p.screenshot({path:`${shots}/${n}.png`})}};
await p.goto('http://localhost:5066/');await p.waitForSelector('.stats');await shot('dashboard');
await go('prices');await shot('price-list');await go('reports');await p.waitForSelector('text=Sales by product');await shot('reports');
await go('neworder');await p.click('[data-act=pick-client-open]');await p.click('#cli-results >> text=Sample Scents');
for(const [q,g,i] of [['amber dusk','100',0],['velvet oud','50',1]]){await p.fill('#prod-q',q);await p.click('#prod-results [data-act=add-item]');await p.fill(`[data-f=qty][data-i="${i}"]`,g)}
await p.click('[data-act=add-custom][data-n=Bottle]');await p.fill('[data-f=price][data-i="2"]','120');await p.fill('[data-f=delivery]','300');await p.fill('[data-f=payNow]','2000');
assert.equal(await p.textContent('#lt-0'),'Rs 2,460');await shot('new-order');
await p.click('[data-act=create-order]');await p.waitForSelector('#m-title:has-text("Invoice HC-")');
const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=pdf]')]);if(shots)await d.saveAs(shots+'/invoice.pdf');await p.keyboard.press('Escape');
await p.reload();await p.waitForSelector('.stats');await go('orders');assert.equal(await p.locator('#ord-list [data-act=open-order]').count(),17);
await p.setViewportSize({width:390,height:800});await p.click('#tabbar [data-v=dashboard]');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390));await shot('phone');
await p.click('#demo-reset');await p.waitForSelector('.stats');await p.click('#tabbar [data-v=orders]');assert.equal(await p.locator('#ord-list [data-act=open-order]').count(),16);
assert.deepEqual(errs,[]);console.log('DEMO PASS. Contacted:',[...hosts].join(', '));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
