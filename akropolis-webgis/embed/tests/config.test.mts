import assert from 'node:assert/strict';
import {normalize,defaultSettings,initialDocument,isNpoint,safeUrl} from '../../../next-app/app/Akrolis3D/config.ts';
import {isValidData} from '../../../next-app/app/Akrolis3D/layers.ts';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import type {FeatureCollection,Polygon,MultiPolygon} from 'geojson';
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
test('Fushat e atributeve: alias, renditje, leje të pavarura, fusha të reja dhe të dhëna të pandryshuara',async()=>{
 const {attributeColumns,attributeValue}=await import('../../../next-app/app/Akrolis3D/config.ts');
 const l=normalize({...initialDocument,layers:[{...initialDocument.layers[0],tableFieldMode:'selected',popupFieldMode:'all',showRowNumber:false,showGeometryColumn:false,showPopupMetrics:false,attributeFields:[{name:'X',label:'Lindja',inTable:true,inPopup:false},{name:'FID',label:'Identifikuesi',inTable:true,inPopup:true},{name:'x',label:'x',inTable:false,inPopup:true},{name:'X',label:'Dublikatë'}]}]}).layers[0];
 const features=[{properties:{FID:1,X:19,x:42,A:7}},{properties:{Z:10}}];
 const original=JSON.stringify(features);
 assert.deepEqual(attributeColumns(l,features,'table').map(f=>[f.name,f.label]),[['X','Lindja'],['FID','Identifikuesi']]);
 assert.deepEqual(attributeColumns(l,features,'popup').map(f=>f.name),['FID','x','A','Z']);
 assert.equal(attributeValue(features[0].properties,'X'),19);assert.equal(attributeValue(features[0].properties,'x'),42);assert.equal(attributeValue(features[0].properties,'constructor'),undefined);
 assert.equal(l.showRowNumber,false);assert.equal(l.showGeometryColumn,false);assert.equal(l.showPopupMetrics,false);
 assert.equal(JSON.stringify(features),original);
 assert.deepEqual(attributeColumns({...l,tableFieldMode:'selected',attributeFields:[]},features,'table'),[]);
 assert.equal(attributeColumns({...l,tableFieldMode:'all',attributeFields:[]},features,'table').length,5);
});

test('Simbologjia e re ruan parazgjedhjet dhe normalizon bibliotekën',()=>{
 const raw={...initialDocument,assets:[{_key:'icon',name:'Test',kind:'icon',url:'https://cdn.sanity.io/files/ko1ud3ml/production/test.svg'},{_key:'bad',kind:'icon',url:'https://example.com/x.svg'}],modelLibrary:[{_key:'tower',kind:'tower',height:9,shape:'hex'}],placements:[{_key:'p',longitude:19.66,latitude:41.77,modelKey:'tower'},{_key:'bad',longitude:999,latitude:41}],layers:[{...initialDocument.layers[0],advanced:{lineStyle:'double',lineGap:7,modelKey:'tower'}}]};
 const s=normalize(raw);assert.equal(s.assets.length,1);assert.equal(s.placements.length,1);assert.equal(s.placements[0].status,'hypothetical');assert.equal(s.modelLibrary[0].height,9);assert.equal(s.layers[0].advanced.lineStyle,'double');assert.equal(normalize(null).layers[0].advanced.lineStyle,'legacy');
});
test('Lartësitë nga fushat e poligoneve: vlera reale, 0, mungesë dhe fallback',async()=>{
 const {attributeHeight}=await import('../../../next-app/app/Akrolis3D/config.ts');
 const s=normalize({...initialDocument,layers:[{...initialDocument.layers[0],heightField:'3D',height:4,extrude:true}]});
 assert.equal(s.layers[0].heightField,'3D');assert.equal(s.layers[0].height,4);assert.equal(normalize(null).layers[0].heightField,'');
 const props={'3D':8.25,Z:382};assert.equal(attributeHeight(props,'3D'),8.25);assert.deepEqual(props,{'3D':8.25,Z:382});
 for(const [value,expected] of [[0,0],['2,75',2.75],['4.5',4.5],[null,null],['',null],[-3,null],[false,null],['abc',null],[Infinity,null]])assert.equal(attributeHeight({'3D':value},'3D'),expected as number|null);
 assert.equal(attributeHeight({},'3D'),null);assert.equal(attributeHeight(props,''),null);
});

test('Tabela e çaktivizuar fsheh atributet edhe në identifikim',async()=>{
 const {attributeColumns}=await import('../../../next-app/app/Akrolis3D/config.ts');
 const l=normalize(null).layers[0],f=[{properties:{FID:1,Name:'Mur'}}];
 assert.equal(attributeColumns(l,f,'popup').length,2);
 assert.deepEqual(attributeColumns({...l,showTable:false},f,'popup'),[]);
 assert.deepEqual(attributeColumns(l,f,'popup',false),[]);
 assert.deepEqual(attributeColumns({...l,showTable:false},f,'table'),[]);
});
test('Pamja 3D zëvendëson vetëm strukturat me modele të dukshme',async()=>{
 const {presentationMode}=await import('../lib/presentation');
 for(const args of [[false,true,true,true,true],[true,false,true,true,true],[true,true,false,false,false],[true,true,true,false,true]] as const){
  assert.deepEqual(presentationMode(args[0],args[1],args[2],args[3],args[4]),{flat:1,volume:false});
 }
 assert.deepEqual(presentationMode(true,true,false,false,true),{flat:0,volume:true});
 assert.deepEqual(presentationMode(true,true,true,true,true),{flat:0,volume:false});
 assert.deepEqual(presentationMode(true,true,true,true,false),{flat:0,volume:false});
});
test('Relievi i gjurmës: terren i sheshtë, pjerrësi dhe interpolim',async()=>{
 const {gridRelief,footprintExtents}=await import('../lib/footprint-relief');
 assert.equal(gridRelief([.1,.2,.9,.8],()=>100),0);
 assert.ok(Math.abs(gridRelief([.25,.25,1.25,1.25],(x,y)=>100+4*x+2*y)-6)<1e-8);
 assert.equal(gridRelief([0,0,2,2],(x,y)=>x===1&&y===1?25:10),15);
 assert.deepEqual(footprintExtents({type:'MultiPolygon',coordinates:[[[[19,41],[20,41],[20,42],[19,41]]],[[[21,42],[22,42],[22,43],[21,42]]]]}),[[19,41,20,42],[21,42,22,43]]);
});
test('Muri poligonal ka çati solide, fasada të mbyllura dhe ruan vrimat reale',async()=>{
 const {wallPrism}=await import('../lib/wall-prism');
 const ring=(points:number[][])=>points.map(([x,z],i)=>({x,z,ground:100+i}));
 const polygon=ring([[0,0],[10,0],[10,4],[6,4],[6,8],[0,8]]);
 const hole=ring([[1,1],[1,3],[3,3],[3,1]]);
 for(const [rings,expected] of [[[polygon],64],[[polygon,hole],60]] as const){
  const g=wallPrism(rings,6),v=g.getAttribute('position'),roof=g.boundingBox!.max.y,edges=new Map<string,number>();let roofArea=0;
  assert.equal(roof,111);assert.equal(g.boundingBox!.min.y,100);
  for(let i=0;i<v.count;i+=3){
   const p=Array.from({length:3},(_,j)=>[v.getX(i+j),v.getY(i+j),v.getZ(i+j)]);
   if(p.every(a=>a[1]===roof))roofArea+=Math.abs((p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0]))/2;
   for(let j=0;j<3;j++){const key=[p[j].join(','),p[(j+1)%3].join(',')].sort().join('|');edges.set(key,(edges.get(key)??0)+1);}
  }
  assert.equal(roofArea,expected);assert.ok([...edges.values()].every(n=>n===2),'mesh duhet të jetë i mbyllur');g.dispose();
 }
});
test('Gjurmët origjinale të mureve prodhojnë sipërfaqe të plota të çative',async()=>{
 const {wallPrism}=await import('../lib/wall-prism');
 const {worldPixel}=await import('../lib/footprint-relief');
 let count=0;
 for(const id of ['380ecb396594cd4557cc','888125dd745426921fbd']){
  const d:FeatureCollection<Polygon|MultiPolygon>=JSON.parse(readFileSync(new URL('../../../next-app/public/akrolis3d-app/data/'+id+'.json',import.meta.url),'utf8'));
  for(const f of d.features){
   const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
   for(const polygon of polygons){
    const origin=worldPixel(polygon[0][0],20);
    const rings=polygon.map((r:number[][])=>r.map(p=>{const [x,z]=worldPixel(p,20);return {x:x-origin[0],z:z-origin[1],ground:100+(x-origin[0])*.001};}));
    const area=(r:{x:number;z:number}[])=>Math.abs(r.reduce((n,a,i)=>{const b=r[(i+1)%r.length];return n+a.x*b.z-b.x*a.z;},0))/2;
    const expected=area(rings[0])-rings.slice(1).reduce((n,r)=>n+area(r),0);
    const mesh=wallPrism(rings,6),v=mesh.getAttribute('position'),roof=mesh.boundingBox!.max.y;let actual=0;
    for(let i=0;i<v.count;i+=3){if([0,1,2].every(j=>v.getY(i+j)===roof))actual+=Math.abs((v.getX(i+1)-v.getX(i))*(v.getZ(i+2)-v.getZ(i))-(v.getZ(i+1)-v.getZ(i))*(v.getX(i+2)-v.getX(i)))/2;}
    assert.ok(Math.abs(actual-expected)<=Math.max(.01,expected*.0001),JSON.stringify({id,expected,actual}));mesh.dispose();count++;
   }
  }
 }
 assert.ok(count>0);console.log('Gjurmë reale muri me çati solide:',count);
});

test('Materiali PBR i murit ruan parazgjedhjet dhe hartat e pavarura',async()=>{
 const {normalizeModels,normalizeAssets}=await import('../../../next-app/app/Akrolis3D/advanced');
 const {materialSources,stonePbr}=await import('../lib/wall-material');
 const models=normalizeModels([{_key:'wall',kind:'wall'},{_key:'tower',kind:'tower'},{_key:'plain',kind:'wall',material:'plain'},{_key:'legacy',kind:'wall',stoneFinish:'legacy'},{_key:'custom',kind:'wall',textureKey:'a',normalTextureKey:'n',roughnessTextureKey:'r',normalStrength:9,roughness:-1}]);
 assert.deepEqual(materialSources(models[0],[]),stonePbr);
 for(const m of models.slice(1,4))assert.deepEqual(materialSources(m,[]),{albedo:undefined,normal:undefined,roughness:undefined});
 const assets=normalizeAssets(['a','n','r'].map(_key=>({_key,kind:'texture',url:'https://cdn.sanity.io/files/ko1ud3ml/production/'+_key+'.png'})));
 assert.deepEqual(materialSources(models[4],assets),{albedo:assets[0].url,normal:assets[1].url,roughness:assets[2].url});
 assert.equal(models[4].normalStrength,2);assert.equal(models[4].roughness,0);
 assert.deepEqual(materialSources({...models[0],textureKey:'a'},assets),{albedo:assets[0].url,normal:undefined,roughness:undefined});
});

test('Opaciteti i simboleve ruan 0 dhe vlerat numerike të vlefshme',async()=>{
 const {symbolOpacity}=await import('../lib/symbology');
 for(const value of [0,.35,1])assert.equal(symbolOpacity(value),value);
 for(const value of [undefined,null,{},'0.5',NaN,Infinity,-1,2])assert.equal(symbolOpacity(value),1);
});
