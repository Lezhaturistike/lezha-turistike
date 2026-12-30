import {along,length,lineString} from '@turf/turf';
import type {Position} from 'geojson';
import {tileBytes} from './tile-archive';

export const terrainBounds:[number,number,number,number]=[19.62158203125, 41.75492216766298, 19.6875, 41.804078144272346];
export const terrainAttribution='DEM: Mapzen Terrain Tiles · Copernicus EU-DEM / USGS SRTM';
export const terrainSource={type:'raster-dem' as const,tiles:['akrolis://terrain/{z}/{x}/{y}.png'],encoding:'terrarium' as const,tileSize:256,minzoom:10,maxzoom:15,bounds:terrainBounds,attribution:terrainAttribution};
export type ProfilePoint={distance:number;elevation:number};
const samples=new Map<string,Promise<ImageData>>();
function getTile(x:number,y:number){
 const path='/terrain/15/'+x+'/'+y+'.png';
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
