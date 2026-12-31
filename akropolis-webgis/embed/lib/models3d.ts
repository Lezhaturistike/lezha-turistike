import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MercatorCoordinate,type Map as GLMap} from 'maplibre-gl';
import type {Geometry,Position} from 'geojson';
import {centroid,feature} from '@turf/turf';
import {compatibleModel,withDimensions,type ModelTemplate} from '../../../next-app/app/Akrolis3D/advanced';
import type {Settings,LayerData} from './layers';
import {sampleElevation} from './terrain';
import {wallPrism} from './wall-prism';
import {materialSources} from './wall-material';
const origin=MercatorCoordinate.fromLngLat([19.6616,41.7787]),unit=origin.meterInMercatorCoordinateUnits();
const transform=new THREE.Matrix4().makeTranslation(origin.x,origin.y,0).multiply(new THREE.Matrix4().makeScale(unit,-unit,unit)).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));
function xy(p:Position){const v=MercatorCoordinate.fromLngLat([p[0],p[1]]);return new THREE.Vector3((v.x-origin.x)/unit,0,(v.y-origin.y)/unit);}
function points(g:Geometry):Position[]{if(g.type==='Point')return [g.coordinates];if(g.type==='MultiPoint')return g.coordinates;if(g.type==='Polygon'||g.type==='MultiPolygon')return [centroid(feature(g)).geometry.coordinates];return [];}
function paths(g:Geometry):Position[][]{switch(g.type){case 'LineString':return [g.coordinates];case 'MultiLineString':return g.coordinates;default:return [];}}
function stone(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;x.fillStyle='#55504b';x.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let k=-1;k<5;k++){let a=145+(r*17+k*13+200)%45;x.fillStyle='rgb('+a+','+(a-12)+','+(a-25)+')';x.fillRect(k*32+(r%2)*16+1,r*16+1,30,14);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
async function material(t:ModelTemplate,s:Settings){
 const sources=materialSources(t,s.assets),loader=new THREE.TextureLoader().setCrossOrigin('anonymous');
 const load=async(url:string|undefined,colorSpace:string)=>{
  if(!url)return undefined;
  try{const tex=await loader.loadAsync(url);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(t.textureScale,t.textureScale);tex.colorSpace=colorSpace;tex.anisotropy=4;return tex;}
  catch{return undefined;}
 };
 const [albedo,normal,roughness]=await Promise.all([load(sources.albedo,THREE.SRGBColorSpace),load(sources.normal,THREE.NoColorSpace),load(sources.roughness,THREE.NoColorSpace)]);
 let map=albedo;
 if(!map&&t.material==='stone'){map=stone();map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(t.textureScale,t.textureScale);}
 // A normal map must match the visible albedo; don't use it when loading the requested image failed.
 if(!albedo&&sources.albedo){normal?.dispose();roughness?.dispose();}
 const matched=!sources.albedo||!!albedo;
 return new THREE.MeshStandardMaterial({color:t.color,map,normalMap:matched?normal:null,normalScale:new THREE.Vector2(t.normalStrength,t.normalStrength),roughnessMap:matched?roughness:null,roughness:t.roughness,metalness:0,transparent:t.opacity<100,opacity:t.opacity/100,side:THREE.DoubleSide});
}
function box(w:number,h:number,d:number,mat:THREE.Material){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);}
function tower(t:ModelTemplate,mat:THREE.Material){
 const g=new THREE.Group(),n=t.shape==='square'?4:t.shape==='hex'?6:32,phase=t.shape==='square'?Math.PI/4:0,rx=t.width/2,rz=t.depth/2;
 const ring=(path:THREE.Path,x:number,z:number,reverse=false)=>{for(let i=0;i<n;i++){const a=phase+(reverse?-1:1)*i*2*Math.PI/n;const f=t.shape==='square'?Math.SQRT2:1;const p=[Math.cos(a)*x*f,Math.sin(a)*z*f];if(i===0)path.moveTo(p[0],p[1]);else path.lineTo(p[0],p[1]);}path.closePath();};
 const shape=new THREE.Shape();ring(shape,rx,rz);const thick=Math.min(t.thickness,rx*.9,rz*.9);const hole=new THREE.Path();ring(hole,rx-thick,rz-thick,true);shape.holes.push(hole);const geo=new THREE.ExtrudeGeometry(shape,{depth:t.height,bevelEnabled:false,curveSegments:16});geo.rotateX(-Math.PI/2);g.add(new THREE.Mesh(geo,mat));
 if(t.battlements){const count=Math.min(32,Math.max(4,Math.round(Math.PI*(rx+rz)/1.5)));for(let i=0;i<count;i++){const a=i*Math.PI*2/count,b=box(Math.min(1,t.width/5),Math.min(1,t.height/5),thick,mat);b.position.set(Math.cos(a)*(rx-thick/2),t.height+Math.min(1,t.height/5)/2,Math.sin(a)*(rz-thick/2));b.rotation.y=-a+Math.PI/2;g.add(b);}}
 if(t.roof==='flat'){const b=box(t.width,.2,t.depth,mat);b.position.y=t.height;g.add(b);}if(t.roof==='cone'){const h=t.height*.35,b=new THREE.Mesh(new THREE.ConeGeometry(rx,h,n),mat);b.scale.z=rz/rx;b.position.y=t.height+h/2;g.add(b);}return g;
}
async function imported(t:ModelTemplate,s:Settings){
 const a=s.assets.find(a=>a.key===t.assetKey&&a.kind==='model');if(!a)throw Error('Modeli mungon');const r=await fetch(a.url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Modeli nuk u ngarkua');const b=await r.arrayBuffer();if(b.byteLength>50_000_000)throw Error('Modeli mbi 50 MB');const v=new DataView(b);const glb=b.byteLength>=20&&v.getUint32(0,true)===0x46546c67;const str=new TextDecoder().decode(glb?b.slice(20,20+v.getUint32(12,true)):b);const j=JSON.parse(str);for(const item of [...(j.buffers??[]),...(j.images??[])])if(item.uri&&!/^data:/.test(item.uri))throw Error('GLTF duhet të ketë burimet të integruara');
 const manager=new THREE.LoadingManager();manager.setURLModifier(u=>{if(!/^(blob:|data:)/.test(u))throw Error('Burim i jashtëm GLTF');return u;});const result=await new GLTFLoader(manager).parseAsync(glb?b:str,'');const model=result.scene;const bb=new THREE.Box3().setFromObject(model),size=bb.getSize(new THREE.Vector3()),center=bb.getCenter(new THREE.Vector3());if(size.x<=0||size.y<=0||size.z<=0)throw Error('Dimensione të pavlefshme');model.position.sub(new THREE.Vector3(center.x,bb.min.y,center.z));const g=new THREE.Group();g.add(model);g.scale.set(t.width/size.x,t.height/size.y,t.depth/size.z);g.traverse(o=>{if(o instanceof THREE.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){m.opacity*=t.opacity/100;m.transparent=m.opacity<1;}});return g;
}
export type ModelCoverage={layers:string[];placements:string[]};
export function installModels(m:GLMap,s:Settings,data:Record<string,{data:LayerData}>,visible:Record<string,boolean>,opacity:Record<string,number>,exag:number,onStatus:(s:string)=>void,onCoverage:(coverage:ModelCoverage)=>void){
 const scene=new THREE.Scene(),camera=new THREE.Camera();scene.add(new THREE.HemisphereLight(0xffffff,0x766452,2.4));const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-30,80,40);scene.add(light);let renderer:THREE.WebGLRenderer|undefined,overlay:HTMLCanvasElement|undefined,active=true,errors=0,count=0;const materials=new Set<THREE.Material>(),cache=new Map<string,Promise<THREE.Material>>();const jobs:Promise<void>[]=[];const coverage:ModelCoverage={layers:[],placements:[]};const groups=new Map<string,{total:number;done:number}>();
 const mat=(t:ModelTemplate)=>{const k=JSON.stringify(t);if(!cache.has(k))cache.set(k,material(t,s).then(x=>{materials.add(x);return x;}));return cache.get(k)!;};
 const ground=async(p:Position,offset=0,absolute=false)=>(absolute?offset:await sampleElevation(p)+offset)*exag;
 const add=async(t:ModelTemplate,p:Position,rot:number,offset=0,absolute=false)=>{const pos=xy(p);pos.y=await ground(p,offset,absolute);const g=t.kind==='import'?await imported(t,s):t.kind==='tower'?tower(t,await mat(t)):box(t.width,t.height,t.thickness,await mat(t));if(t.kind==='wall')g.position.y=t.height/2;const group=new THREE.Group();group.add(g);group.position.copy(pos);group.rotation.y=-rot*Math.PI/180;if(active){scene.add(group);count++;m.triggerRepaint();}else dispose(group);};
 let segs=0;
 const wall=async(t:ModelTemplate,p:Position,q:Position)=>{const a=xy(p),b=xy(q);a.y=await ground(p);b.y=await ground(q);const d=b.clone().sub(a);if(d.length()<.05)return;const z=d.clone().normalize(),up=new THREE.Vector3(0,1,0),side=new THREE.Vector3().crossVectors(up,z).normalize(),vertical=new THREE.Vector3().crossVectors(z,side).normalize();const g=box(t.thickness,t.height,d.length(),await mat(t));g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,vertical,z));g.position.copy(a.clone().add(b).multiplyScalar(.5)).addScaledVector(vertical,t.height/2);if(active){scene.add(g);count++;m.triggerRepaint();}else dispose(g);};
 const solidWall=async(t:ModelTemplate,polygon:Position[][])=>{
  const rings=await Promise.all(polygon.map(r=>Promise.all(r.map(async p=>{const pos=xy(p);return {x:pos.x,z:pos.z,ground:await ground(p)};}))));
  const geometry=wallPrism(rings,t.height);try{const g=new THREE.Mesh(geometry,await mat(t));if(active){scene.add(g);count++;m.triggerRepaint();}else geometry.dispose();}catch(e){geometry.dispose();throw e;}
 };
 const task=(p:Promise<void>,key:string)=>{const g=groups.get(key)??{total:0,done:0};groups.set(key,g);g.total++;jobs.push(p.then(()=>{g.done++;}).catch(()=>{errors++;}));};
 for(const l of s.layers){const t=s.modelLibrary.find(t=>t.key===l.advanced.modelKey);if(!t||!visible[l.id]||!compatibleModel(l.kind,t))continue;for(const f of (data[l.id]?.data.features??[]).slice(0,200)){const h=Number(f.properties?.[l.advanced.modelHeightField]);const tt=withDimensions({...t,opacity:t.opacity*(opacity[l.id]??100)/100},{scale:l.advanced.modelScale,height:Number.isFinite(h)&&h>0&&h<=150?h:undefined});if(t.kind==='wall'){if(f.geometry.type==='Polygon')task(solidWall(tt,f.geometry.coordinates),'layer:'+l.id);else if(f.geometry.type==='MultiPolygon')for(const polygon of f.geometry.coordinates)task(solidWall(tt,polygon),'layer:'+l.id);else for(const path of paths(f.geometry))for(let i=1;i<path.length&&segs<500;i++,segs++)task(wall(tt,path[i-1],path[i]),'layer:'+l.id);}else for(const p of points(f.geometry).slice(0,50))task(add(tt,p,l.advanced.modelRotation),'layer:'+l.id);}}
 for(const p of s.placements.filter(p=>p.enabled&&p.show3d)){const t=s.modelLibrary.find(t=>t.key===p.modelKey);if(t)task(add(withDimensions(t,p),[p.longitude,p.latitude],p.rotation,p.altitude,p.altitudeMode==='absolute'),'placement:'+p.key);else errors++;}
 function dispose(o:THREE.Object3D){o.traverse(n=>{if(n instanceof THREE.Mesh){n.geometry.dispose();for(const mat of Array.isArray(n.material)?n.material:[n.material]){for(const v of Object.values(mat))if(v instanceof THREE.Texture)v.dispose();mat.dispose();}}});}
 overlay=document.createElement('canvas');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;';overlay.setAttribute('aria-hidden','true');m.getCanvasContainer().appendChild(overlay);
 try{renderer=new THREE.WebGLRenderer({canvas:overlay,alpha:true,antialias:true});}catch(e){active=false;overlay.remove();throw e;}
 renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
 const draw=()=>{if(!renderer||!overlay||!active)return;const w=m.getCanvas().clientWidth,h=m.getCanvas().clientHeight;const size=renderer.getSize(new THREE.Vector2());if(size.x!==w||size.y!==h)renderer.setSize(w,h,false);camera.projectionMatrix.fromArray(m.transform.getProjectionDataForCustomLayer(false).mainMatrix).multiply(transform);renderer.render(scene,camera);};
 m.on('render',draw);m.triggerRepaint();onStatus(jobs.length?'Duke ngarkuar modelet…':'');void Promise.all(jobs).then(()=>{if(active){for(const [key,g] of groups)if(g.total>0&&g.done===g.total){if(key.startsWith('layer:'))coverage.layers.push(key.slice(6));else coverage.placements.push(key.slice(10));}onCoverage(coverage);onStatus(count+' elemente 3D'+(errors?' · '+errors+' nuk u ngarkuan':''));m.triggerRepaint();}});
 return()=>{active=false;m.off('render',draw);dispose(scene);for(const mat of materials)mat.dispose();renderer?.dispose();overlay?.remove();};
}

