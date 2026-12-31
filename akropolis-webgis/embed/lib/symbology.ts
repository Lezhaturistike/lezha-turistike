import type {Map as GLMap,SymbolLayerSpecification} from 'maplibre-gl';
import type {LayerDef,Settings} from './layers';
export {lineDash} from '../../../next-app/app/Akrolis3D/advanced';
export function imageId(id:string,type:string){return 'akrol-art-'+id+'-'+type;}
// Atlas sets circle/line opacity as numeric values; MapLibre's getter returns unknown.
export function symbolOpacity(value:unknown):number{return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=1?value:1;}
async function raster(url:string|undefined,size:number,shape:string,color:string,stroke:string){
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d')!;
 if(url){const i=new Image();i.crossOrigin='anonymous';i.src=url;await i.decode();if(!i.naturalWidth||!i.naturalHeight)throw Error('Imazh i pavlefshëm');const ratio=Math.min(size/i.naturalWidth,size/i.naturalHeight);const w=i.naturalWidth*ratio,h=i.naturalHeight*ratio;ctx.drawImage(i,(size-w)/2,(size-h)/2,w,h);}
 else{ctx.fillStyle=color;ctx.strokeStyle=stroke;ctx.lineWidth=Math.max(1,size/16);ctx.beginPath();const p=size*.12,q=size*.88,m=size/2;
 if(shape==='triangle'){ctx.moveTo(m,p);ctx.lineTo(q,q);ctx.lineTo(p,q);}
 else if(shape==='diamond'){ctx.moveTo(m,p);ctx.lineTo(q,m);ctx.lineTo(m,q);ctx.lineTo(p,m);}
 else if(shape==='tower'){ctx.moveTo(p,q);ctx.lineTo(p,p);ctx.lineTo(size*.32,p);ctx.lineTo(size*.32,size*.33);ctx.lineTo(size*.43,size*.33);ctx.lineTo(size*.43,p);ctx.lineTo(size*.57,p);ctx.lineTo(size*.57,size*.33);ctx.lineTo(size*.68,size*.33);ctx.lineTo(size*.68,p);ctx.lineTo(q,p);ctx.lineTo(q,q);}
 else ctx.rect(p,p,q-p,q-p);ctx.closePath();ctx.fill();ctx.stroke();}
 return ctx.getImageData(0,0,size,size);
}
export async function applyArtwork(m:GLMap,l:LayerDef,s:Settings,active:()=>boolean){
 const a=l.advanced, asset=(key:string,kind:string)=>s.assets.find(x=>x.key===key&&x.kind===kind)?.url;
 const jobs:Promise<void>[]=[];
 const add=async(type:string,url:string|undefined,size:number,shape:string,apply:(id:string)=>void)=>{
  if(!url&&shape==='image')throw Error('Aseti mungon');const image=await raster(url,size,shape,l.color,l.strokeColor);if(!active()||!m.getSource(l.id))return;
  const id=imageId(l.id,type);if(m.hasImage(id))m.removeImage(id);m.addImage(id,image);apply(id);
 };
 if(m.getLayer(l.id+'-point')&&a.pointStyle!=='circle')jobs.push(add('point',asset(a.pointIconKey,'icon'),a.pointSize,a.pointStyle,id=>{
  const rot:NonNullable<SymbolLayerSpecification['layout']>['icon-rotate']=a.pointRotationField?['to-number',['get',a.pointRotationField],a.pointRotation]:a.pointRotation;
  m.addLayer({id:l.id+'-icon',type:'symbol',source:l.id,layout:{'icon-image':id,'icon-allow-overlap':true,'icon-ignore-placement':true,'icon-rotate':rot,'icon-rotation-alignment':'map',visibility:m.getLayoutProperty(l.id+'-point','visibility')??'visible'},paint:{'icon-opacity':symbolOpacity(m.getPaintProperty(l.id+'-point','circle-opacity'))}});m.setPaintProperty(l.id+'-point','circle-opacity',0);m.setPaintProperty(l.id+'-point','circle-stroke-opacity',0);
 }));
 if(a.lineStyle==='symbol'&&m.getLayer(l.id+'-line'))jobs.push(add('line',asset(a.lineSymbolKey,'icon'),a.pointSize,'image',id=>{
  m.addLayer({id:l.id+'-lineicon',type:'symbol',source:l.id,layout:{'symbol-placement':'line','symbol-spacing':a.lineSymbolSpacing,'icon-image':id,'icon-allow-overlap':true,visibility:m.getLayoutProperty(l.id+'-line','visibility')??'visible'},paint:{'icon-opacity':symbolOpacity(m.getPaintProperty(l.id+'-line','line-opacity'))}});
 }));
 if(a.fillTextureKey&&m.getLayer(l.id+'-fill'))jobs.push(add('fill',asset(a.fillTextureKey,'texture'),a.fillTextureSize,'image',id=>m.setPaintProperty(l.id+'-fill','fill-pattern',id)));
 const result=await Promise.allSettled(jobs);return result.some(r=>r.status==='rejected');
}

