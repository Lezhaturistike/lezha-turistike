import fs from 'node:fs';
import assert from 'node:assert/strict';
import {layers,isValidData} from '../lib/layers.ts';
import {area,length,bbox} from '@turf/turf';
let count=0;
for(const layer of layers){
 const data=JSON.parse(fs.readFileSync(new URL('../public/data/'+layer.id+'.json',import.meta.url),'utf8'));
 assert(isValidData(data,layer.kind),layer.name+' GeoJSON i pavlefshëm');
 const b=bbox(data); assert(b[0]>19&&b[2]<20&&b[1]>41&&b[3]<42,'Koordinata të papritura');
 for(const f of data.features){if(f.geometry.type==='Polygon')assert(area(f)>0);if(f.geometry.type==='LineString')assert(length(f)>0);}
 count+=data.features.length;
 console.log(layer.name,data.features.length,layer.kind,b);
}
assert.equal(count,51);console.log('OK: 8 shtresa, 51 objekte.');
const manifest=JSON.parse(fs.readFileSync(new URL('../public/terrain/manifest.json',import.meta.url),'utf8'));
for(const folder of ['terrain','relief']){
 const root=new URL('../public/'+folder+'/',import.meta.url);
 const pngs=fs.readdirSync(root,{recursive:true,encoding:'utf8'}).filter(p=>p.endsWith('.png'));
 assert.equal(pngs.length,manifest.tiles);
 for(const name of pngs){const b=fs.readFileSync(new URL(name,root));assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16),256);assert.equal(b.readUInt32BE(20),256);}
 console.log('OK:',folder,pngs.length,'tile PNG 256 × 256');
}
