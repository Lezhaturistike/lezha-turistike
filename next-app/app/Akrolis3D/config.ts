export type Kind = 'Polygon'|'LineString'|'Point'|'MultiPolygon'|'MultiLineString'|'MultiPoint';
export type LayerDef = {id:string;name:string;kind:Kind;color:string;strokeColor:string;pointStrokeWidth:number;modelRadius:number;group:string;url:string;description:string;visible:boolean;opacity:number;downloadable:boolean;identify:boolean;showTable:boolean;legend:boolean;extrude:boolean;height:number;radius:number;width:number;fillOpacity:number;dashed:boolean;snapshotId?:string};
export type Settings = {title:string;subtitle:string;projectTitle:string;projectSubtitle:string;description:string;base:string;start3d:boolean;showLegend:boolean;showMeasure:boolean;showIdentify:boolean;showExport:boolean;show3d:boolean;showBasemap:boolean;showTable:boolean;layers:LayerDef[]};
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
export const defaultLayers:LayerDef[]=original.map(([id,name,kind,color,group])=>({id,name,kind,color,strokeColor:kind==='Point'?'#10232e':color,pointStrokeWidth:2,modelRadius:3,group,url:'https://api.npoint.io/'+id,description:'',visible:true,opacity:100,downloadable:true,identify:true,showTable:true,legend:true,extrude:kind==='Point'||kind==='Polygon'&&group==='Strukturat',height:kind==='Point'?6:4,radius:kind==='Point'?7:7,width:kind==='Polygon'?2.4:3.1,fillOpacity:group==='Zona studimore'?13:48,dashed:id==='3d314eebe76d840e9de1',snapshotId:id}));
export const defaultSettings:Settings={title:'AKROLIS 3D',subtitle:'GIS I TRASHËGIMISË',projectTitle:'Dokumentim arkeologjik',projectSubtitle:'Hartë e strukturave dhe LiDAR',description:'Web GIS për dokumentimin e strukturave arkeologjike.',base:'relief',start3d:false,showLegend:true,showMeasure:true,showIdentify:true,showExport:true,show3d:true,showBasemap:true,showTable:true,layers:defaultLayers};
export const kinds:Kind[]=['Polygon','LineString','Point','MultiPolygon','MultiLineString','MultiPoint'];
export const bases=['satellite','street','topo','relief','blank'];
export const isNpoint=(url:string)=>/^https:\/\/api\.npoint\.io\/[a-f0-9]{12,40}$/.test(url);
export const safeUrl=(value:unknown):value is string=>{if(typeof value!=='string')return false;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash;}catch{return false;}};
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'?v as Record<string,unknown>:{};
const string=(v:unknown,d:string,max=200)=>typeof v==='string'&&v.trim()?v.trim().slice(0,max):d;
const hex=(v:unknown,d:string)=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
const bool=(v:unknown,d:boolean)=>typeof v==='boolean'?v:d;
const num=(v:unknown,d:number,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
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
  layers.push({id:'cms-'+id+'~',name:string(l.name,'Shtresë'),kind:kind as Kind,url,group:string(l.group,'Shtresa'),description:string(l.description,'',2000),color:hex(l.color,'#65e3c0'),strokeColor:hex(l.strokeColor,kind==='Point'||kind==='MultiPoint'?'#10232e':hex(l.color,'#65e3c0')),pointStrokeWidth:num(l.pointStrokeWidth,2,0,15),modelRadius:num(l.modelRadius,3,0.5,100),visible:bool(l.visible,true),opacity:num(l.opacity,100,0,100),downloadable:bool(l.downloadable,false),identify:bool(l.identify,true),showTable:bool(l.showTable,true),legend:bool(l.legend,true),extrude:bool(l.extrude,false),height:num(l.height,4,0,100),radius:num(l.radius,7,1,30),width:num(l.width,3,0.5,15),fillOpacity:num(l.fillOpacity,48,0,100),dashed:bool(l.dashed,false),snapshotId:snapshot?.id});
 }
 return {...defaultSettings,title:string(r.title,defaultSettings.title),subtitle:string(r.subtitle,defaultSettings.subtitle),projectTitle:string(r.projectTitle,defaultSettings.projectTitle),projectSubtitle:string(r.projectSubtitle,defaultSettings.projectSubtitle),description:string(r.description,defaultSettings.description,5000),base:bases.includes(String(r.base))?String(r.base):defaultSettings.base,start3d:bool(r.start3d,false),showLegend:bool(r.showLegend,true),showMeasure:bool(r.showMeasure,true),showIdentify:bool(r.showIdentify,true),showExport:bool(r.showExport,true),show3d:bool(r.show3d,true),showBasemap:bool(r.showBasemap,true),showTable:bool(r.showTable,true),layers};
}
export const initialDocument={...defaultSettings,layers:defaultLayers.map(({id,snapshotId,...l})=>({...l,_key:id,_type:'akrolisLayer',sourceType:'url',enabled:true}))};
