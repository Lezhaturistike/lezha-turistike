import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'terrain-assets');
let total=0;
for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.json.gz')).sort()){
 const entries=JSON.parse(gunzipSync(fs.readFileSync(path.join(dir,file))).toString('utf8'));
 for(const item of entries){
  if(!/^public\/(terrain|relief)\/\d+\/\d+\/\d+\.png$/.test(item.path))throw new Error('Shteg i pavlefshëm: '+item.path);
  const dest=path.join(root,item.path);
  const hash=b=>createHash('sha256').update(b).digest('hex');
  if(!fs.existsSync(dest)||hash(fs.readFileSync(dest))!==item.sha256){
   const bytes=Buffer.from(item.base64,'base64');
   if(hash(bytes)!==item.sha256)throw new Error('Checksum i pavlefshëm: '+item.path);
   fs.mkdirSync(path.dirname(dest),{recursive:true});
   fs.writeFileSync(dest,bytes);
  }
  total++;
 }
}
if(total!==110)throw new Error('Numër i papritur tile: '+total);
console.log('Akropolis: '+total+' tile DEM/reliev të verifikuara.');
