const definitions = [
 ['6275eda7e515c380f30b','Polygon'], ['45b6cb3a9c3d6c5e9237','Polygon'],
 ['380ecb396594cd4557cc','Polygon'], ['888125dd745426921fbd','Polygon'],
 ['975c547e1b91cff84076','LineString'], ['3d314eebe76d840e9de1','LineString'],
 ['1ed63275ed27a150b04d','LineString'], ['c1cbf46e42c940d007e1','Point']
] as const;
export const layers=definitions.map(([id,kind])=>({id,kind}));
export const apiUrl=(id:string)=>'https://api.npoint.io/'+id;
const isObject=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object';
const pos=(v:unknown):boolean=>Array.isArray(v)&&v.length>=2&&v.every(n=>typeof n==='number'&&Number.isFinite(n))&&Math.abs(v[0])<=180&&Math.abs(v[1])<=90;
const line=(v:unknown):boolean=>Array.isArray(v)&&v.length>=2&&v.every(pos);
const ring=(v:unknown):boolean=>Array.isArray(v)&&v.length>=4&&v.every(pos)&&v[0][0]===v[v.length-1][0]&&v[0][1]===v[v.length-1][1];
export function isValidData(v:unknown,kind:string):boolean {
 if(!isObject(v)||v.type!=='FeatureCollection'||!Array.isArray(v.features))return false;
 return v.features.every(f=>{
  if(!isObject(f)||f.type!=='Feature'||!isObject(f.geometry)||f.geometry.type!==kind)return false;
  const c=f.geometry.coordinates;
  const poly=(v:unknown):boolean=>Array.isArray(v)&&v.length>0&&v.every(ring);
  return kind==='Point'?pos(c):kind==='LineString'?line(c):kind==='Polygon'?poly(c):Array.isArray(c)&&c.length>0&&(kind==='MultiPoint'?c.every(pos):kind==='MultiLineString'?c.every(line):kind==='MultiPolygon'&&c.every(poly));
 });
}
