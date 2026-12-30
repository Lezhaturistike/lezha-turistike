import {along,length,lineString} from '@turf/turf';
import type {Position} from 'geojson';
import {tileBytes} from './tile-archive';

export const terrainBounds:[number,number,number,number]=[19.62158203125, 41.75492216766298, 19.6875, 41.804078144272346];
export const terrainAttribution='DEM: Mapzen Terrain Tiles · Copernicus EU-DEM / USGS SRTM';
export const terrainSource={type:'raster-dem' as const,tiles:['akrolis://terrain/{z}/{x}/{y}.png'],encoding:'terrarium' as const,tileSize:256,minzoom:10,maxzoom:15,bounds:terrainBounds,attribution:terrainAttribution};
export type ProfilePoint={distance:number;elevation:number};
const samples=new Map<string,Promise<ImageData>>();
function getTile(x:number,y:number,z=15){
 const path='/terrain/'+z+'/'+x+'/'+y+'.png';
 if(!samples.has(path)){const request=(async()=>{
  const bytes=await tileBytes(path);
  const im=await createImageBitmap(new Blob([bytes],{type:'image/png'}));const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
  const ctx=cv.getContext('2d',{willReadFrequently:true});if(!ctx){im.close();throw Error('DEM i palexueshëm');}
  ctx.drawImage(im,0,0);im.close();return ctx.getImageData(0,0,cv.width,cv.height);
 })();samples.set(path,request);request.catch(()=>samples.delete(path));}
 return samples.get(path)!;
}
export async function sampleElevation(position:Position){
 const [lon,lat]=position;
 if(lon<terrainBounds[0]||lat<terrainBounds[1]||lon>=terrainBounds[2]||lat>=terrainBounds[3])throw Error('Jashtë mbulimit DEM');
 const n=2**15;const x=(lon+180)/360*n;const y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n;
 const tile=await getTile(Math.floor(x),Math.floor(y));
 const px=Math.min(tile.width-1,Math.max(0,Math.floor((x-Math.floor(x))*tile.width)));
 const py=Math.min(tile.height-1,Math.max(0,Math.floor((y-Math.floor(y))*tile.height)));
 const i=(py*tile.width+px)*4;
 return tile.data[i]*256+tile.data[i+1]+tile.data[i+2]/256-32768;
}
export async function elevationProfile(vertices:Position[]):Promise<ProfilePoint[]>{
 const line=lineString(vertices);const km=length(line,{units:'kilometers'});
 if(km<=0)throw Error('Linja nuk ka gjatësi.');
 const count=Math.min(80,Math.max(2,Math.ceil(km*1000/25)+1));
 return Promise.all(Array.from({length:count},async(_,i)=>{const d=km*i/(count-1);const p=along(line,d,{units:'kilometers'}).geometry.coordinates;return {distance:d*1000,elevation:await sampleElevation(p)};}));
}


import type {Polygon,MultiPolygon} from 'geojson';
import {footprintExtents,pixelRect,gridExtrema,interpolateGrid,projectedCentroid,mayBeClipped,type Extent} from './footprint-relief';
/** Local foundation correction, using the DEM pyramids of the terrain renderer.
 * The roof is referenced to the projected outer-ring centroid; large geometries
 * can be clipped by vector tiles, so use a conservative range for those.
 * No absolute altitude or user-provided height is written to the source data.
 */
async function extentRelief(extent:Extent,ring:Position[],z:number):Promise<number>{
 const rect=pixelRect(extent,z);
 const [x0,y0,x1,y1]=rect;
 const tx0=Math.floor(Math.floor(x0)/256),ty0=Math.floor(Math.floor(y0)/256);
 const tx1=Math.floor(Math.ceil(x1)/256),ty1=Math.floor(Math.ceil(y1)/256);
 const tiles=new Map<string,ImageData>();
 await Promise.all(Array.from({length:(tx1-tx0+1)*(ty1-ty0+1)},(_,i)=>{
  const x=tx0+i%(tx1-tx0+1),y=ty0+Math.floor(i/(tx1-tx0+1));
  return getTile(x,y,z).then(im=>{tiles.set(x+'/'+y,im);});
 }));
 const read=(x:number,y:number)=>{
  const tx=Math.floor(x/256),ty=Math.floor(y/256),im=tiles.get(tx+'/'+ty);
  if(!im||im.width!==256||im.height!==256)throw Error('DEM i paplotë');
  const i=((y-ty*256)*256+x-tx*256)*4;return im.data[i]*256+im.data[i+1]+im.data[i+2]/256-32768;
 };
 const {low,high}=gridExtrema(rect,read);
 const [cx,cy]=projectedCentroid(ring,z);
 const reference=mayBeClipped(extent)?low:interpolateGrid(cx,cy,read);
 return Math.max(0,high-reference);
}
export async function polygonTerrainRelief(geometry:Polygon|MultiPolygon):Promise<number>{
 const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
 const extents=footprintExtents(geometry).map((extent,i)=>({extent,ring:polygons[i][0]})).filter(({extent:[w,s,e,n]})=>w>=terrainBounds[0]&&s>=terrainBounds[1]&&e<terrainBounds[2]&&n<terrainBounds[3]);
 if(!extents.length)return 0;
 // At different zooms the renderer can use a different DEM pyramid level.
 // Bound the correction across available levels, without changing user heights.
 const jobs=extents.flatMap(({extent,ring})=>Array.from({length:6},(_,i)=>extentRelief(extent,ring,i+10)));
 const results=await Promise.allSettled(jobs);
 return Math.max(0,...results.flatMap(r=>r.status==='fulfilled'?[r.value]:[]));
}
