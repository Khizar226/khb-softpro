const fs=require('fs');fs.copyFileSync('public/index.html','docs/index.html');fs.copyFileSync('public/logo.png','docs/logo.png');fs.cpSync('public/vendor','docs/vendor',{recursive:true});
