export type AssetKind='icon'|'texture'|'model';
export type ArtAsset={key:string;name:string;kind:AssetKind;url:string};
export type ModelKind='tower'|'wall'|'import';
export type ModelTemplate={key:string;name:string;kind:ModelKind;shape:'round'|'square'|'hex';roof:'none'|'flat'|'cone';height:number;width:number;depth:number;thickness:number;battlements:boolean;material:'stone'|'plain';color:string;opacity:number;textureKey:string;textureScale:number;stoneFinish:'realistic'|'legacy';normalTextureKey:string;roughnessTextureKey:string;normalStrength:number;roughness:number;assetKey:string};
export type Placement={key:string;name:string;description:string;modelKey:string;longitude:number;latitude:number;rotation:number;scale:number;altitudeMode:'terrain'|'absolute';altitude:number;show2d:boolean;show3d:boolean;enabled:boolean;status:'documented'|'hypothetical';height?:number;width?:number;depth?:number};
export type AdvancedStyle={pointStyle:'circle'|'square'|'triangle'|'diamond'|'tower'|'image';pointIconKey:string;pointSize:number;pointRotation:number;pointRotationField:string;lineStyle:'legacy'|'solid'|'dash'|'dot'|'dashdot'|'double'|'symbol';lineGap:number;lineSymbolKey:string;lineSymbolSpacing:number;fillTextureKey:string;fillTextureSize:number;modelKey:string;modelRotation:number;modelHeightField:string;modelScale:number};
export const defaultAdvanced:AdvancedStyle={pointStyle:'circle',pointIconKey:'',pointSize:24,pointRotation:0,pointRotationField:'',lineStyle:'legacy',lineGap:4,lineSymbolKey:'',lineSymbolSpacing:45,fillTextureKey:'',fillTextureSize:64,modelKey:'',modelRotation:0,modelHeightField:'',modelScale:1};
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'?v as Record<string,unknown>:{};
const str=(v:unknown,max=200)=>typeof v==='string'?v.trim().slice(0,max):'';
const num=(v:unknown,d:number,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
const opt=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:undefined;
const bool=(v:unknown,d:boolean)=>typeof v==='boolean'?v:d;
const one=<T extends string>(v:unknown,options:readonly T[],d:T):T=>options.includes(v as T)?v as T:d;
const hex=(v:unknown,d:string)=>typeof v==='string'&&/^#[a-f\d]{6}$/i.test(v)?v:d;
const key=(v:unknown)=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)?v:'';
export function normalizeAdvanced(v:unknown):AdvancedStyle{
 const r=obj(v);
 return {pointStyle:one(r.pointStyle,['circle','square','triangle','diamond','tower','image'],'circle'),pointIconKey:key(r.pointIconKey),pointSize:num(r.pointSize,24,8,128),pointRotation:num(r.pointRotation,0,-360,360),pointRotationField:str(r.pointRotationField,250),lineStyle:one(r.lineStyle,['legacy','solid','dash','dot','dashdot','double','symbol'],'legacy'),lineGap:num(r.lineGap,4,1,30),lineSymbolKey:key(r.lineSymbolKey),lineSymbolSpacing:num(r.lineSymbolSpacing,45,10,250),fillTextureKey:key(r.fillTextureKey),fillTextureSize:num(r.fillTextureSize,64,16,256),modelKey:key(r.modelKey),modelRotation:num(r.modelRotation,0,-360,360),modelHeightField:str(r.modelHeightField,250),modelScale:num(r.modelScale,1,.01,100)};
}
export function assetUrl(v:unknown,kind:AssetKind):string|undefined{
 if(typeof v!=='string')return;
 try{const u=new URL(v);if(u.protocol!=='https:'||u.hostname!=='cdn.sanity.io'||u.port||u.username||u.password||u.search||u.hash||!/^\/(files|images)\/ko1ud3ml\/production\/[a-z0-9_.-]+$/i.test(u.pathname))return;
 const ext=u.pathname.split('.').pop()?.toLowerCase();const allowed=kind==='model'?['glb','gltf']:kind==='texture'?['png','jpg','jpeg','webp']:['svg','png','jpg','jpeg','webp'];if(ext&&allowed.includes(ext))return u.href;
 }catch{return;}
}
export function normalizeAssets(v:unknown):ArtAsset[]{
 const out:ArtAsset[]=[],seen=new Set<string>();
 for(const value of Array.isArray(v)?v.slice(0,100):[]){const r=obj(value),k=key(r._key),kind=one(r.kind,['icon','texture','model'],'icon'),url=assetUrl(r.url,kind);if(!k||seen.has(k)||!url)continue;seen.add(k);out.push({key:k,name:str(r.name)||k,kind,url});}return out;
}
export function normalizeModels(v:unknown):ModelTemplate[]{
 const out:ModelTemplate[]=[],seen=new Set<string>();
 for(const value of Array.isArray(v)?v.slice(0,100):[]){const r=obj(value),k=key(r._key);if(!k||seen.has(k))continue;seen.add(k);out.push({key:k,name:str(r.name)||k,kind:one(r.kind,['tower','wall','import'],'tower'),shape:one(r.shape,['round','square','hex'],'round'),roof:one(r.roof,['none','flat','cone'],'none'),height:num(r.height,6,.2,150),width:num(r.width,6,.2,200),depth:num(r.depth,6,.2,200),thickness:num(r.thickness,.6,.05,10),battlements:bool(r.battlements,true),material:one(r.material,['stone','plain'],'stone'),color:hex(r.color,'#c7b39a'),opacity:num(r.opacity,100,0,100),textureKey:key(r.textureKey),textureScale:num(r.textureScale,2,.1,30),stoneFinish:one(r.stoneFinish,['realistic','legacy'],r.kind==='wall'?'realistic':'legacy'),normalTextureKey:key(r.normalTextureKey),roughnessTextureKey:key(r.roughnessTextureKey),normalStrength:num(r.normalStrength,.85,0,2),roughness:num(r.roughness,.9,0,1),assetKey:key(r.assetKey)});}return out;
}
export function normalizePlacements(v:unknown):Placement[]{
 const out:Placement[]=[],seen=new Set<string>();
 for(const value of Array.isArray(v)?v.slice(0,150):[]){const r=obj(value),k=key(r._key),longitude=opt(r.longitude,-180,180),latitude=opt(r.latitude,-85,85);if(!k||seen.has(k)||longitude===undefined||latitude===undefined)continue;seen.add(k);out.push({key:k,name:str(r.name)||'Objekt 3D',description:str(r.description,3000),modelKey:key(r.modelKey),longitude,latitude,rotation:num(r.rotation,0,-360,360),scale:num(r.scale,1,.01,100),altitudeMode:one(r.altitudeMode,['terrain','absolute'],'terrain'),altitude:num(r.altitude,0,-1000,10000),show2d:bool(r.show2d,true),show3d:bool(r.show3d,true),enabled:bool(r.enabled,true),status:one(r.status,['documented','hypothetical'],'hypothetical'),height:opt(r.height,.2,150),width:opt(r.width,.2,200),depth:opt(r.depth,.2,200)});}return out;
}
export function withDimensions(model:ModelTemplate,placement:Pick<Placement,'height'|'width'|'depth'|'scale'>):ModelTemplate{
 return {...model,height:(placement.height??model.height)*placement.scale,width:(placement.width??model.width)*placement.scale,depth:(placement.depth??model.depth)*placement.scale,thickness:model.thickness*placement.scale};
}
export function lineDash(style:AdvancedStyle['lineStyle'],legacy:boolean):number[]|undefined{
 return style==='legacy'?(legacy?[2,2]:undefined):style==='dash'?[3,2]:style==='dot'?[.25,2]:style==='dashdot'?[3,1.5,.25,1.5]:undefined;
}
export function compatibleModel(kind:string,model:ModelTemplate|undefined):boolean{
 if(!model)return false;
 return model.kind==='wall'?['Polygon','MultiPolygon','LineString','MultiLineString'].includes(kind):['Point','MultiPoint','Polygon','MultiPolygon'].includes(kind);
}

