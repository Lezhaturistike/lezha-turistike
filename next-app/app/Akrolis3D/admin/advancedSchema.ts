import {defineField,defineArrayMember} from 'sanity';
import {ColorInput} from './ColorInput';
import {LibrarySelect} from './LibrarySelect';
import {defaultAdvanced} from '../advanced';
const select=(name:string,title:string,items:{title:string;value:string}[],initialValue:string)=>defineField({name,title,type:'string',initialValue,options:{list:items}});
const opts=(pairs:[string,string][])=>pairs.map(([value,title])=>({value,title}));
const n=(name:string,title:string,initialValue:number,min:number,max:number)=>defineField({name,title,type:'number',initialValue,validation:r=>r.min(min).max(max)});
const optionalN=(name:string,title:string,min:number,max:number)=>defineField({name,title,type:'number',validation:r=>r.min(min).max(max)});
const b=(name:string,title:string,initialValue:boolean)=>defineField({name,title,type:'boolean',initialValue});
const link=(name:string,title:string)=>defineField({name,title,type:'string',components:{input:LibrarySelect},description:'Referencë në bibliotekën e këtij projekti.'});
const t=(name:string,title:string,required=false)=>defineField({name,title,type:'string',validation:r=>required?r.required().max(200):r.max(250)});
export const advancedLayerField=defineField({name:'advanced',title:'Stilet e avancuara 2D / modeli 3D',description:'Përcakto simbologjinë dhe dimensionet e modelit të kësaj shtrese. Udhëzimet janë vetëm në administrim, jo në hartën publike.',type:'object',fieldset:'advanced',initialValue:defaultAdvanced,fields:[
 select('pointStyle','Simboli i pikës',opts([['circle','Rreth (simbologjia ekzistuese)'],['square','Katror'],['triangle','Trekëndësh'],['diamond','Romb'],['tower','Kullë'],['image','Imazh SVG / PNG nga biblioteka']]),'circle'),
 link('pointIconKey','Imazhi i pikës'),n('pointSize','Madhësia e simbolit (px)',24,8,128),n('pointRotation','Rrotullimi i simbolit (°)',0,-360,360),t('pointRotationField','Fusha atributive e rrotullimit (opsionale)'),
 select('lineStyle','Lloji i vijës',opts([['legacy','Simbologjia ekzistuese'],['solid','E vazhduar'],['dash','E ndërprerë'],['dot','Me pika'],['dashdot','Vijë-pikë'],['double','E dyfishtë'],['symbol','Me simbole']]),'legacy'),
 n('lineGap','Hapësira e vijës së dyfishtë (px)',4,1,30),link('lineSymbolKey','Simboli përgjatë vijës'),n('lineSymbolSpacing','Distanca midis simboleve (px)',45,10,250),
 link('fillTextureKey','Tekstura e poligonit 2D'),n('fillTextureSize','Madhësia e modelit 2D (px)',64,16,256),
 link('modelKey','Modeli 3D nga biblioteka'),n('modelRotation','Orientimi i modelit (°)',0,-360,360),t('modelHeightField','Fusha atributive e lartësisë (m, opsionale)'),n('modelScale','Shkalla e modelit',1,.01,100)
]});
export const assetLibraryField=defineField({name:'assets',title:'Biblioteka e simboleve, teksturave dhe skedarëve 3D',type:'array',group:'library',validation:r=>r.max(100),of:[
 defineArrayMember({name:'akrolisAsset',title:'Aset',type:'object',fields:[
 t('name','Emërtimi',true),select('kind','Lloji i asetit',opts([['icon','Simbol SVG / PNG'],['texture','Teksturë PNG / JPG / WebP'],['model','Model GLB / GLTF i integruar']]),'icon'),
 defineField({name:'file',title:'Ngarko skedarin',type:'file',options:{accept:'.svg,.png,.jpg,.jpeg,.webp,.glb,.gltf'},validation:r=>r.required(),description:'Modelet GLTF duhet të kenë buffer-at dhe teksturat të integruara; prefero GLB. Përdor vetëm asete për të cilat ke të drejta.'})
 ],preview:{select:{title:'name',subtitle:'kind'}}})
]});
export const modelLibraryField=defineField({name:'modelLibrary',title:'Biblioteka e modeleve të ripërdorshme 3D',type:'array',group:'library',validation:r=>r.max(100),of:[
 defineArrayMember({name:'akrolisModel',title:'Model 3D',type:'object',fields:[
 t('name','Emri i modelit',true),select('kind','Lloji i modelit',opts([['tower','Kullë procedurale'],['wall','Mur procedural'],['import','GLB / GLTF']]),'tower'),
 link('assetKey','Skedari GLB / GLTF'),select('shape','Forma e kullës',opts([['round','Rrethore'],['square','Katrore'],['hex','Gjashtëkëndore']]),'round'),
 n('height','Lartësia (m)',6,.2,150),n('width','Gjerësia / diametri / gjatësia e murit (m)',6,.2,200),n('depth','Thellësia (m)',6,.2,200),n('thickness','Trashësia e murit (m)',.6,.05,10),
 b('battlements','Frëngji ilustruese',true),select('roof','Çatia',opts([['none','Pa çati'],['flat','E sheshtë'],['cone','Konike']]),'none'),
 select('material','Materiali procedural',opts([['stone','Gur ilustrues'],['plain','Ngjyrë e thjeshtë']]),'stone'),
 defineField({name:'color',title:'Ngjyra / toni',type:'string',initialValue:'#c7b39a',components:{input:ColorInput},validation:r=>r.regex(/^#[0-9a-fA-F]{6}$/)}),
 defineField({name:'stoneFinish',title:'Pamja e gurit pa teksturë të ngarkuar',type:'string',options:{list:opts([['realistic','Gur gëlqeror realist (PBR)'],['legacy','Gur i thjeshtë (stili i mëparshëm)']])},hidden:({parent})=>parent?.kind==='import',description:'Pa zgjedhje, muret procedurale përdorin gurin realist. Për të mbajtur konturin e poligonit zgjidh Mur procedural, jo GLB.'}),
 link('textureKey','Tekstura e ngjyrës (Albedo)'),link('normalTextureKey','Tekstura e relievit (Normal Map)'),link('roughnessTextureKey','Tekstura e ashpërsisë (Roughness Map)'),n('normalStrength','Intensiteti i relievit',.85,0,2),n('roughness','Ashpërsia e materialit',.9,0,1),n('textureScale','Përsëritja e teksturës (faktor)',2,.1,30),n('opacity','Opaciteti (%)',100,0,100)
 ],preview:{select:{title:'name',subtitle:'kind'}}})
]});
export const placementsField=defineField({name:'placements',title:'Vendosja e objekteve individuale',type:'array',group:'placements',description:'Koordinatat WGS84 (longitude, latitude). Për DEM lokal vendosi brenda zonës së mbulimit. Modelet e reja janë hipotetike derisa të dokumentohen.',validation:r=>r.max(150),of:[
 defineArrayMember({name:'akrolisPlacement',title:'Pozicion modeli',type:'object',fields:[
 t('name','Emërtimi i objektit',true),defineField({name:'description',title:'Përshkrimi / dokumentimi',type:'text',rows:3,validation:r=>r.max(3000)}),
 link('modelKey','Modeli nga biblioteka'),defineField({name:'longitude',title:'Longitude (°)',type:'number',validation:r=>r.required().min(-180).max(180)}),defineField({name:'latitude',title:'Latitude (°)',type:'number',validation:r=>r.required().min(-85).max(85)}),
 n('rotation','Orientimi (°)',0,-360,360),n('scale','Shkallëzimi',1,.01,100),optionalN('height','Lartësi e veçantë (m, opsionale)',.2,150),optionalN('width','Gjerësi e veçantë (m, opsionale)',.2,200),optionalN('depth','Thellësi e veçantë (m, opsionale)',.2,200),
 select('altitudeMode','Referenca vertikale',opts([['terrain','Përshtatje me DEM'],['absolute','Lartësi absolute']]),'terrain'),n('altitude','Zhvendosja mbi DEM ose lartësia absolute (m)',0,-1000,10000),
 select('status','Statusi arkeologjik',opts([['hypothetical','Rindërtim hipotetik / ilustrues'],['documented','Model i dokumentuar']]),'hypothetical'),
 b('enabled','Aktivizo objektin',true),b('show2d','Shfaq shenjën në 2D',true),b('show3d','Shfaq modelin në 3D',true)
 ],preview:{select:{title:'name',subtitle:'status'}}})
]});


