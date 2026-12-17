import {mkdir,cp,readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
await mkdir('dist',{recursive:true});
await cp('web','dist',{recursive:true});
await cp('data','dist/data',{recursive:true});
// One version for the complete UI prevents cached modules/CSS from mixing releases.
const names=(await readdir('web')).filter(name=>/\.(js|css|html)$/.test(name)).sort();
const sources=await Promise.all(names.map(name=>readFile('web/'+name,'utf8')));
const hash=createHash('sha256').update(sources.join('\n'));
for(const file of (await readdir('data')).filter(f=>f.endsWith('.json')).sort())hash.update(await readFile('data/'+file));
const version=hash.digest('hex').slice(0,12);
for(let i=0;i<names.length;i++){
  let source=sources[i];
  if(names[i].endsWith('.js'))source=source.replace(/(from\s+['"])(\.\/[^'"]+\.js)(['"])/g,`$1$2?v=${version}$3`);
  if(names[i]==='index.html')source=source.replace(/(href="style\.css|src="app\.js)"/g,`$1?v=${version}"`);
  await writeFile('dist/'+names[i],source);
}
console.log('Built equipment catalog.');
