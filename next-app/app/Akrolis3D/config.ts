import {defaultAdvanced,normalizeAdvanced,normalizeAssets,normalizeModels,normalizePlacements,type AdvancedStyle,type ArtAsset,type ModelTemplate,type Placement} from './advanced';
export type Kind = 'Polygon'|'LineString'|'Point'|'MultiPolygon'|'MultiLineString'|'MultiPoint';
export type AttributeMode='all'|'selected';
export type AttributeField={name:string;label:string;inTable:boolean;inPopup:boolean};
export type LayerDef = {advanced:AdvancedStyle;tableFieldMode:AttributeMode;popupFieldMode:AttributeMode;attributeFields:AttributeField[];showRowNumber:boolean;showGeometryColumn:boolean;showPopupMetrics:boolean;id:string;name:string;kind:Kind;color:string;strokeColor:string;pointStrokeWidth:number;modelRadius:number;group:string;url:string;description:string;visible:boolean;opacity:number;downloadable:boolean;identify:boolean;showTable:boolean;legend:boolean;extrude:boolean;height:number;heightField:string;radius:number;width:number;fillOpacity:number;dashed:boolean;snapshotId?:string};
export type AboutSection={key:string;title:string;body:string};
export type AboutAuthor={key:string;name:string;role:string;affiliation:string;url?:string};
export type AboutInstitution={key:string;name:string;description:string;url?:string;logoUrl?:string;alt:string};
export type AboutLogo={key:string;name:string;alt:string;logoUrl:string;url?:string};
export type AboutReference={key:string;title:string;description:string;url?:string};
export type Settings = {assets:ArtAsset[];modelLibrary:ModelTemplate[];placements:Placement[];showAbout:boolean;aboutTitle:string;aboutSections:AboutSection[];aboutAuthors:AboutAuthor[];aboutInstitutions:AboutInstitution[];aboutLogos:AboutLogo[];aboutReferences:AboutReference[];aboutCopyright:string;title:string;subtitle:string;projectTitle:string;projectSubtitle:string;description:string;base:string;start3d:boolean;showLegend:boolean;showMeasure:boolean;showIdentify:boolean;showExport:boolean;show3d:boolean;showBasemap:boolean;showTable:boolean;layers:LayerDef[]};
const original=[
 ['6275eda7e515c380f30b','Zona e Akrolis','Polygon','#e8bf63','Zona studimore'],
 ['45b6cb3a9c3d6c5e9237','Protecisima e Mundshme','Polygon','#bb9ae8','Zona studimore'],
 ['380ecb396594cd4557cc','Muri Kryesor · poligone','Polygon','#f2a66e','Strukturat'],
 ['888125dd745426921fbd','Muri','Polygon','#f4d984','Strukturat'],
 ['975c547e1b91cff84076','Muri Kryesor · vija','LineString','#ff786f','Strukturat'],
 ['3d314eebe76d840e9de1','Muri i Supozuar Akrolis','LineString','#d6a0fa','Interpretim'],
 ['1ed63275ed27a150b04d','Muri Akrolis · LiDAR','LineString','#65e3c0','Interpretim'],
 ['c1cbf46e42c940d007e1','Kulla Bastion','Point','#70baff','Strukturat'],
] as const;
export const defaultLayers:LayerDef[]=original.map(([id,name,kind,color,group])=>({id,name,kind,color,advanced:defaultAdvanced,tableFieldMode:'all',popupFieldMode:'all',attributeFields:[],showRowNumber:true,showGeometryColumn:true,showPopupMetrics:true,strokeColor:kind==='Point'?'#10232e':color,pointStrokeWidth:2,modelRadius:3,group,url:'https://api.npoint.io/'+id,description:'',visible:true,opacity:100,downloadable:true,identify:true,showTable:true,legend:true,extrude:kind==='Point'||kind==='Polygon'&&group==='Strukturat',height:kind==='Point'?6:4,heightField:'',radius:kind==='Point'?7:7,width:kind==='Polygon'?2.4:3.1,fillOpacity:group==='Zona studimore'?13:48,dashed:id==='3d314eebe76d840e9de1',snapshotId:id}));
export const defaultAboutSections:AboutSection[]=[
 {key:'sources',title:'Burimet e të dhënave',body:'Të dhënat vektoriale GeoJSON dokumentojnë strukturat arkeologjike dhe zonat studimore.'},
 {key:'crs',title:'Sistemi koordinativ dhe matjet',body:'Gjeometritë janë në longitude/latitude, në përputhje me WGS 84 (CRS nuk deklarohet në burim). Koordinatat UTM 34N llogariten me proj4; matjet hapësinore me Turf.js. Atributet origjinale nuk ndryshohen.'},
 {key:'terrain',title:'Terreni dhe modelet 3D',body:'Terreni lokal: Mapzen Terrain Tiles, Copernicus EU-DEM / USGS SRTM. Lartësitë e volumeve janë ilustruese dhe nuk përfaqësojnë rindërtim të verifikuar. Profili DEM përdor lartësi pa ekzagjerim.'},
 {key:'basemaps',title:'Hartat bazë',body:'Hartat bazë janë shërbime të jashtme. Disponueshmëria dhe aktualiteti i tyre varen nga ofruesit.'}
];
export const defaultSettings:Settings={assets:[],modelLibrary:[],placements:[],showAbout:true,aboutTitle:'Rreth Akrolis',aboutSections:defaultAboutSections,aboutAuthors:[],aboutInstitutions:[],aboutLogos:[],aboutReferences:[],aboutCopyright:'',title:'AKROLIS 3D',subtitle:'GIS I TRASHËGIMISË',projectTitle:'Dokumentim arkeologjik',projectSubtitle:'Hartë e strukturave dhe LiDAR',description:'Web GIS për dokumentimin e strukturave arkeologjike.',base:'relief',start3d:false,showLegend:true,showMeasure:true,showIdentify:true,showExport:true,show3d:true,showBasemap:true,showTable:true,layers:defaultLayers};
export const kinds:Kind[]=['Polygon','LineString','Point','MultiPolygon','MultiLineString','MultiPoint'];
export const bases=['satellite','street','topo','relief','blank'];
export const isNpoint=(url:string)=>/^https:\/\/api\.npoint\.io\/[a-f0-9]{12,40}$/.test(url);
export const safeUrl=(value:unknown):value is string=>{if(typeof value!=='string')return false;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash;}catch{return false;}};
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'?v as Record<string,unknown>:{};
const string=(v:unknown,d:string,max=200)=>typeof v==='string'&&v.trim()?v.trim().slice(0,max):d;
const hex=(v:unknown,d:string)=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
const bool=(v:unknown,d:boolean)=>typeof v==='boolean'?v:d;
const num=(v:unknown,d:number,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
const optionalText=(v:unknown,max=2000)=>typeof v==='string'?v.trim().slice(0,max):'';
const optionalUrl=(v:unknown)=>safeUrl(v)?v:undefined;
const logoUrl=(v:unknown)=>safeUrl(v)&&v.startsWith('https://cdn.sanity.io/images/ko1ud3ml/production/')?v:undefined;
function rows<T>(input:unknown,convert:(r:Record<string,unknown>,key:string)=>T|null):T[]{
 const used=new Set<string>();const out:T[]=[];
 for(const [i,v] of (Array.isArray(input)?input.slice(0,30):[]).entries()){
  const r=obj(v),key=typeof r._key==='string'&&r._key?r._key:'item-'+i;if(used.has(key))continue;used.add(key);
  const item=convert(r,key);if(item)out.push(item);
 }return out;
}
export const aboutSeed={
 showAbout:true,aboutTitle:defaultSettings.aboutTitle,
 aboutSections:defaultAboutSections.map(({key,...section})=>({...section,_key:key,_type:'akrolisAboutSection'})),
 aboutAuthors:[],aboutInstitutions:[],aboutLogos:[],aboutReferences:[],aboutCopyright:''
};
export function normalizeAttributeFields(raw:unknown):AttributeField[]{
 const seen=new Set<string>(),out:AttributeField[]=[];
 for(const value of Array.isArray(raw)?raw.slice(0,300):[]){
  const f=obj(value),name=f.name;
  if(typeof name!=='string'||!name.trim()||name.length>250||seen.has(name))continue;
  seen.add(name);out.push({name,label:optionalText(f.label,200)||name,inTable:bool(f.inTable,true),inPopup:bool(f.inPopup,true)});
 }return out;
}
export function discoverAttributeNames(features:readonly {properties?:unknown}[]):string[]{
 const names=new Set<string>();
 for(const f of features)if(f&&f.properties&&typeof f.properties==='object'&&!Array.isArray(f.properties)){
  for(const name of Object.keys(f.properties))if(name.trim()&&name.length<=250)names.add(name);
 }
 return [...names];
}
export function attributeColumns(layer:Pick<LayerDef,'attributeFields'|'tableFieldMode'|'popupFieldMode'|'showTable'>,features:readonly {properties?:unknown}[],surface:'table'|'popup',showTables=true):AttributeField[]{
 if(!showTables||!layer.showTable)return [];
 const names=discoverAttributeNames(features),actual=new Set(names),configured=new Set(layer.attributeFields.map(f=>f.name));
 const fields=layer.attributeFields.filter(f=>actual.has(f.name)&&(surface==='table'?f.inTable:f.inPopup));
 const mode=surface==='table'?layer.tableFieldMode:layer.popupFieldMode;
 if(mode==='all')for(const name of names)if(!configured.has(name))fields.push({name,label:name,inTable:true,inPopup:true});
 return fields;
}
export function attributeValue(properties:unknown,name:string):unknown{
 return properties&&typeof properties==='object'&&Object.prototype.hasOwnProperty.call(properties,name)?(properties as Record<string,unknown>)[name]:undefined;
}
/** Relative height in metres, not an absolute elevation. Zero is a valid measured value. */
export function attributeHeight(properties:unknown,field:string):number|null{
 if(!field)return null;const raw=attributeValue(properties,field);
 const value=typeof raw==='number'?raw:typeof raw==='string'&&/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw.trim())?Number(raw.trim().replace(',','.')):NaN;
 return Number.isFinite(value)&&value>=0?value:null;
}
export function normalize(raw:unknown):Settings {
 if(raw===null||raw===undefined)return defaultSettings;
 const r=obj(raw),seen=new Set<string>();
 const layers:LayerDef[]=[];
 for(const value of Array.isArray(r.layers)?r.layers.slice(0,100):[]){
  const l=obj(value),id=l._key,kind=l.kind,url=l.sourceType==='file'?l.fileUrl:l.url;
  if(typeof id!=='string'||!/^[-_a-zA-Z0-9]{1,80}$/.test(id)||seen.has(id)||!kinds.includes(kind as Kind)||!safeUrl(url)||l.enabled===false)continue;
  seen.add(id);
  const snapshot=defaultLayers.find(x=>x.url===url&&x.kind===kind);
  // Prefix every editable key to avoid collisions with base, selection and model sources.
  layers.push({id:'cms-'+id+'~',advanced:normalizeAdvanced(l.advanced),tableFieldMode:l.tableFieldMode==='selected'?'selected':'all',popupFieldMode:l.popupFieldMode==='selected'?'selected':'all',attributeFields:normalizeAttributeFields(l.attributeFields),showRowNumber:bool(l.showRowNumber,true),showGeometryColumn:bool(l.showGeometryColumn,true),showPopupMetrics:bool(l.showPopupMetrics,true),name:string(l.name,'Shtresë'),kind:kind as Kind,url,group:string(l.group,'Shtresa'),description:string(l.description,'',2000),color:hex(l.color,'#65e3c0'),strokeColor:hex(l.strokeColor,kind==='Point'||kind==='MultiPoint'?'#10232e':hex(l.color,'#65e3c0')),pointStrokeWidth:num(l.pointStrokeWidth,2,0,15),modelRadius:num(l.modelRadius,3,0.5,100),visible:bool(l.visible,true),opacity:num(l.opacity,100,0,100),downloadable:bool(l.downloadable,false),identify:bool(l.identify,true),showTable:bool(l.showTable,true),legend:bool(l.legend,true),extrude:bool(l.extrude,false),height:num(l.height,4,0,100),heightField:optionalText(l.heightField,250),radius:num(l.radius,7,1,30),width:num(l.width,3,0.5,15),fillOpacity:num(l.fillOpacity,48,0,100),dashed:bool(l.dashed,false),snapshotId:snapshot?.id});
 }
 const configured=typeof r.aboutTitle==='string'&&r.aboutTitle.trim().length>0;
 const aboutSections=configured||Array.isArray(r.aboutSections)?rows(r.aboutSections,(v,key)=>{const title=optionalText(v.title,200),body=optionalText(v.body,5000);return title||body?{key,title,body}:null;}):defaultAboutSections;
 const aboutAuthors=rows(r.aboutAuthors,(v,key)=>{const name=optionalText(v.name,200);return name?{key,name,role:optionalText(v.role,200),affiliation:optionalText(v.affiliation,200),url:optionalUrl(v.url)}:null;});
 const aboutInstitutions=rows(r.aboutInstitutions,(v,key)=>{const name=optionalText(v.name,200);return name?{key,name,description:optionalText(v.description),url:optionalUrl(v.url),logoUrl:logoUrl(v.logoUrl),alt:optionalText(v.alt,200)||name}:null;});
 const aboutLogos=rows(r.aboutLogos,(v,key)=>{const image=logoUrl(v.logoUrl);return image?{key,name:optionalText(v.name,200),alt:optionalText(v.alt,200)||optionalText(v.name,200)||'Logo',logoUrl:image,url:optionalUrl(v.url)}:null;});
 const aboutReferences=rows(r.aboutReferences,(v,key)=>{const title=optionalText(v.title,200);return title?{key,title,description:optionalText(v.description),url:optionalUrl(v.url)}:null;});
 return {...defaultSettings,assets:normalizeAssets(r.assets),modelLibrary:normalizeModels(r.modelLibrary),placements:normalizePlacements(r.placements),showAbout:bool(r.showAbout,true),aboutTitle:string(r.aboutTitle,defaultSettings.aboutTitle),aboutSections,aboutAuthors,aboutInstitutions,aboutLogos,aboutReferences,aboutCopyright:optionalText(r.aboutCopyright,5000),title:string(r.title,defaultSettings.title),subtitle:string(r.subtitle,defaultSettings.subtitle),projectTitle:string(r.projectTitle,defaultSettings.projectTitle),projectSubtitle:string(r.projectSubtitle,defaultSettings.projectSubtitle),description:configured?optionalText(r.description,5000):string(r.description,defaultSettings.description,5000),base:bases.includes(String(r.base))?String(r.base):defaultSettings.base,start3d:bool(r.start3d,false),showLegend:bool(r.showLegend,true),showMeasure:bool(r.showMeasure,true),showIdentify:bool(r.showIdentify,true),showExport:bool(r.showExport,true),show3d:bool(r.show3d,true),showBasemap:bool(r.showBasemap,true),showTable:bool(r.showTable,true),layers};
}
export const initialDocument={...defaultSettings,...aboutSeed,layers:defaultLayers.map(({id,snapshotId,...l})=>({...l,_key:id,_type:'akrolisLayer',sourceType:'url',enabled:true}))};

