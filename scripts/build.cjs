const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
for(const f of ['index.html','style.css','app.js','domain.js']){
 if(!fs.statSync(path.join(root,'site',f)).isFile())throw Error('Missing site file: '+f);
}
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
for(const f of ['index.html','style.css','app.js','domain.js'])fs.copyFileSync(path.join(root,'site',f),path.join(root,'dist',f));
console.log('Static site ready.');
