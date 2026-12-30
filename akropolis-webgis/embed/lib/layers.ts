import type {FeatureCollection, Geometry} from 'geojson';
export type {LayerDef,Settings} from '../../../next-app/app/Akrolis3D/config';
export type LayerData = FeatureCollection<Geometry>;
export const isNpoint=(url:string)=>/^https:\/\/api\.npoint\.io\/[a-f0-9]{12,40}$/.test(url);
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
  if(g.type==='MultiPoint')return g.coordinates.length>0&&g.coordinates.every(pos);
  if(g.type==='MultiLineString')return g.coordinates.length>0&&g.coordinates.every(line);
  if(g.type==='MultiPolygon')return g.coordinates.length>0&&g.coordinates.every(p=>p.length>0&&p.every(ring));
  return false;
 });
}
