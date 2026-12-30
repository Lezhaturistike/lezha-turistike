import type {Polygon,MultiPolygon,Position} from 'geojson';
export type Extent=[number,number,number,number];
/** Use each polygon component separately; holes do not enlarge the outer extent. */
export function footprintExtents(geometry:Polygon|MultiPolygon):Extent[]{
 const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
 return polygons.flatMap(p=>{
  const ring=p[0];if(!ring?.length)return [];
  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
  for(const [x,y] of ring){if(!Number.isFinite(x)||!Number.isFinite(y))return [];w=Math.min(w,x);s=Math.min(s,y);e=Math.max(e,x);n=Math.max(n,y);}
  return [[w,s,e,n] as Extent];
 });
}
/** Coordinates matching the DEM tile pixel grid (MapLibre terrain interpolation). */
export function worldPixel([lng,lat]:Position,z:number):[number,number]{
 const scale=256*2**z;
 return [(lng+180)/360*scale,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*scale];
}
export function pixelRect(extent:Extent,z:number):Extent{
 const [w,s,e,n]=extent;const [x0,y0]=worldPixel([w,n],z),[x1,y1]=worldPixel([e,s],z);
 return [x0,y0,x1,y1];
}
/** A bilinear grid reaches its extrema at the rectangle edges and grid knots.
 * Sample these exact breakpoints rather than whole adjacent DEM pixels.
 */
function knots(a:number,b:number):number[]{
 const values=[a];for(let i=Math.ceil(a);i<b;i++)if(i>a)values.push(i);
 if(b>a)values.push(b);return values;
}
export function gridExtrema(rect:Extent,read:(x:number,y:number)=>number):{low:number;high:number}{
 const [x0,y0,x1,y1]=rect;let low=Infinity,high=-Infinity;
 for(const x of knots(x0,x1))for(const y of knots(y0,y1)){
  const v=interpolateGrid(x,y,read);
  low=Math.min(low,v);high=Math.max(high,v);
 }
 return {low,high};
}
export function gridRelief(rect:Extent,read:(x:number,y:number)=>number):number{const {low,high}=gridExtrema(rect,read);return Math.max(0,high-low);}
export function interpolateGrid(x:number,y:number,read:(x:number,y:number)=>number):number{
 const i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j;
 const a=read(i,j),b=dx?read(i+1,j):a,c=dy?read(i,j+1):a,d=dx&&dy?read(i+1,j+1):dx?b:c;
 const v=(a+(b-a)*dx)*(1-dy)+(c+(d-c)*dx)*dy;
 if(!Number.isFinite(v))throw Error('DEM i paplotë');return v;
}
/** MapLibre averages the outer-ring vertices in projected tile space. */
export function projectedCentroid(ring:Position[],z:number):[number,number]{
 const closed=ring.length>1&&ring[0][0]===ring.at(-1)![0]&&ring[0][1]===ring.at(-1)![1];const vertices=closed?ring.slice(0,-1):ring;
 const sum=vertices.reduce((v,p)=>{const [x,y]=worldPixel(p,z);return [v[0]+x,v[1]+y];},[0,0]);return [sum[0]/vertices.length,sum[1]/vertices.length];
}
/** Larger shapes may be clipped in GeoJSON tiles; use the conservative relief.
 * Smaller shapes fit the GeoJSON buffer at the source maximum zoom (18). */
export function mayBeClipped(extent:Extent):boolean{const [x0,y0,x1,y1]=pixelRect(extent,18);return x1-x0>64||y1-y0>64;}
