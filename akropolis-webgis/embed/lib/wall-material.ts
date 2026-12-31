import type {ArtAsset,ModelTemplate} from '../../../next-app/app/Akrolis3D/advanced';

const root='/akrolis3d-app/materials/guri-akrolis';
export const stonePbr={albedo:root+'/albedo.webp',normal:root+'/normal.webp',roughness:root+'/roughness.webp'} as const;
/** Each custom map overrides only its own channel. Never apply a mismatched
 * built-in normal/roughness map to an unrelated uploaded albedo. */
export function materialSources(t:ModelTemplate,assets:readonly ArtAsset[]){
 const url=(key:string)=>assets.find(a=>a.key===key&&a.kind==='texture')?.url;
 const custom=url(t.textureKey),preset=!custom&&t.material==='stone'&&t.stoneFinish==='realistic';
 return {albedo:custom||(preset?stonePbr.albedo:undefined),
  normal:url(t.normalTextureKey)||(preset?stonePbr.normal:undefined),
  roughness:url(t.roughnessTextureKey)||(preset?stonePbr.roughness:undefined)};
}
