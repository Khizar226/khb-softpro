// npm test: builds a test copy, starts the local Firebase emulators, and runs the screens with several users.
// Never touches the live store. Needs Google Chrome, the Firebase CLI and Java 21+.
const {execSync}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),site=path.join(root,'.tmp/site'),jre=path.join(root,'.tools/jre/bin');
process.chdir(root);fs.mkdirSync(site,{recursive:true});
const env={...process.env};if(fs.existsSync(jre)){const k=Object.keys(env).find(x=>x.toUpperCase()==='PATH');env[k]=jre+path.delimiter+env[k]}
const run=c=>execSync(c,{stdio:'inherit',env});
try{
  run('npx esbuild src/app.js --bundle --alias:store=./src/db.js --format=iife --target=es2020 --define:EMU=true --log-level=error --outfile=.tmp/site/app.js');
  fs.cpSync('public/index.html',site+'/index.html');fs.cpSync('public/logo.png',site+'/logo.png');fs.cpSync('public/vendor',site+'/vendor',{recursive:true});
  run('firebase emulators:exec --only auth,firestore --project demo-store "node tests/online.test.js .tmp/site"');
}catch(e){console.error('TESTS FAILED');process.exit(1)}
