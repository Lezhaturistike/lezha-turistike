import type {FeatureCollection, Geometry} from 'geojson';
export const layers = [
 {id:'6275eda7e515c380f30b',name:'Zona e Akropolit',kind:'Polygon',color:'#e8bf63',group:'Zona studimore'},
 {id:'45b6cb3a9c3d6c5e9237',name:'Protecisima e Mundshme',kind:'Polygon',color:'#bb9ae8',group:'Zona studimore'},
 {id:'380ecb396594cd4557cc',name:'Muri Kryesor · poligone',kind:'Polygon',color:'#f2a66e',group:'Strukturat'},
 {id:'888125dd745426921fbd',name:'Muri',kind:'Polygon',color:'#f4d984',group:'Strukturat'},
 {id:'975c547e1b91cff84076',name:'Muri Kryesor · vija',kind:'LineString',color:'#ff786f',group:'Strukturat'},
 {id:'3d314eebe76d840e9de1',name:'Muri i Supozuar Akrolis',kind:'LineString',color:'#d6a0fa',group:'Interpretim'},
 {id:'1ed63275ed27a150b04d',name:'Muri Akrolis · LiDAR',kind:'LineString',color:'#65e3c0',group:'Interpretim'},
 {id:'c1cbf46e42c940d007e1',name:'Kulla Bastion',kind:'Point',color:'#70baff',group:'Strukturat'},
] as const;
export type LayerDef = typeof layers[number];
export type LayerData = FeatureCollection<Geometry>;
export const apiUrl = (id:string) => 'https://api.npoint.io/'+id;
export const initialBounds: [[number,number],[number,number]] = [[19.660939634895605,41.77672093812535],[19.662646804898404,41.78060690426524]];
export function isValidData(value:unknown, kind:string):value is LayerData {
 if(!value || typeof value!=='object')return false;
 const d=value as LayerData;
 if(d.type!=='FeatureCollection'||!Array.isArray(d.features))return false;
 const pos=(v:unknown):boolean=>Array.isArray(v)&&v.length>=2&&v.every(n=>typeof n==='number'&&Number.isFinite(n))&&Math.abs(v[0])<=180&&Math.abs(v[1])<=90;
 const line=(v:unknown):boolean=>Array.isArray(v)&&v.length>=2&&v.every(pos);
 const ring=(v:unknown):boolean=>Array.isArray(v)&&v.length>=4&&v.every(pos)&&v[0][0]===v.at(-1)[0]&&v[0][1]===v.at(-1)[1];
 return d.features.every(f=>{
  if(f?.type!=='Feature'||f.geometry?.type!==kind)return false;
  const g=f.geometry;
  if(g.type==='Point')return pos(g.coordinates);
  if(g.type==='LineString')return line(g.coordinates);
  if(g.type==='Polygon')return g.coordinates.length>0&&g.coordinates.every(ring);
  return false;
 });
}
