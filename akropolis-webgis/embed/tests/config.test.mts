import assert from 'node:assert/strict';
import {normalize,defaultSettings,initialDocument,isNpoint,safeUrl} from '../../../next-app/app/Akrolis3D/config.ts';
import {isValidData} from '../../../next-app/app/Akrolis3D/layers.ts';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
test('8 burimet origjinale dhe 51 objekte',()=>{
 const s=normalize(null);assert.equal(s.layers.length,8);
 let count=0;
 for(const l of s.layers){const d=JSON.parse(readFileSync(new URL('../../../next-app/public/akrolis3d-app/data/'+l.id+'.json',import.meta.url),'utf8'));assert.ok(isValidData(d,l.kind));count+=d.features.length;}
 assert.equal(count,51);
});
test('Renditje, ndryshim emri, kufizime eksporti, burim i ri, heqje',()=>{
 const first=initialDocument.layers[0], second=initialDocument.layers[1];
 const raw={...initialDocument,showExport:false,layers:[{...second,enabled:false},{...first,name:'Emri i ri',downloadable:false,opacity:40},{...first,_key:'new',url:'https://example.org/new.geojson',kind:'MultiPoint',downloadable:true},{...first,_key:'file',sourceType:'file',fileUrl:'https://cdn.sanity.io/files/example/production/sample.geojson'}]};
 const s=normalize(raw);assert.equal(s.layers.length,3);assert.equal(s.layers[0].name,'Emri i ri');assert.equal(s.layers[0].downloadable,false);assert.equal(s.layers[0].opacity,40);assert.equal(s.layers[0].snapshotId,first._key);assert.equal(s.layers[1].snapshotId,undefined);assert.equal(s.layers[2].url,'https://cdn.sanity.io/files/example/production/sample.geojson');assert.equal(s.showExport,false);
 assert.equal(normalize({...initialDocument,layers:[]}).layers.length,0);
 assert.equal(normalize({...initialDocument,layers:[{...first,url:'http://localhost:80'}]}).layers.length,0);
 assert.equal(defaultSettings.layers.length,8);
 assert.equal(safeUrl('javascript:alert(1)'),false);assert.equal(isNpoint('https://api.npoint.io/380ecb396594cd4557cc'),true);assert.equal(isNpoint('https://api.npoint.io.evil.example/380ecb396594cd4557cc'),false);
});
test('Multi-geometri dhe kufij WGS84',()=>{
 const wrap=(geometry:unknown)=>({type:'FeatureCollection',features:[{type:'Feature',geometry,properties:{}}]});
 assert.ok(isValidData(wrap({type:'MultiPoint',coordinates:[[19,41],[20,42]]}),'MultiPoint'));
 assert.ok(!isValidData(wrap({type:'Point',coordinates:[350000,4200000]}),'Point'));
 assert.ok(!isValidData(wrap({type:'Polygon',coordinates:[[[19,41],[20,41],[20,42],[19,42]]]}),'Polygon'));
});
test('Rreth Akrolis ruan informacionin fillestar dhe përshkrimin ekzistues',()=>{
 const s=normalize({description:'Përshkrimi i ruajtur',layers:initialDocument.layers});
 assert.equal(s.description,'Përshkrimi i ruajtur');
 assert.equal(s.aboutTitle,'Rreth Akrolis');
 assert.equal(s.aboutSections.length,4);
 assert.equal(s.layers.length,8);
});
test('Rreth Akrolis lejon editim, renditje, fshirje, logo dhe lidhje të sigurta',()=>{
 const s=normalize({...initialDocument,aboutTitle:'Informacion i ri',showAbout:false,description:'',aboutSections:[{_key:'b',title:'Seksioni II',body:'B'},{_key:'a',title:'Seksioni I',body:'A'}],aboutAuthors:[{_key:'a',name:'Autor test',role:'GIS',url:'javascript:alert(1)'}],aboutInstitutions:[{_key:'i',name:'Institucion test',logoUrl:'https://cdn.sanity.io/images/ko1ud3ml/production/test.png'}],aboutLogos:[{_key:'bad',logoUrl:'https://example.org/test.png'},{_key:'good',name:'Test',logoUrl:'https://cdn.sanity.io/images/ko1ud3ml/production/logo.png'}],aboutReferences:[{_key:'r',title:'Referencë',url:'https://example.org'}],aboutCopyright:'Licencë test'});
 assert.equal(s.aboutTitle,'Informacion i ri');assert.equal(s.showAbout,false);assert.equal(s.description,'');
 assert.deepEqual(s.aboutSections.map(x=>x.title),['Seksioni II','Seksioni I']);
 assert.equal(s.aboutAuthors[0].url,undefined);assert.ok(s.aboutInstitutions[0].logoUrl);
 assert.equal(s.aboutLogos.length,1);assert.equal(s.aboutReferences[0].url,'https://example.org');assert.equal(s.aboutCopyright,'Licencë test');
 assert.equal(normalize({...initialDocument,aboutSections:[]}).aboutSections.length,0);
 assert.equal(normalize({...initialDocument,aboutSections:null}).aboutSections.length,0);
});
