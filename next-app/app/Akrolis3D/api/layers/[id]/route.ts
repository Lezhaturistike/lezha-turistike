import {getSettings} from '../../../cms';
import {isNpoint} from '../../../config';
import {isValidData} from '../../../layers';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 try{
  const layer=(await getSettings()).layers.find(l=>l.id===id);
  if(!layer||!isNpoint(layer.url))return Response.json({error:'Shtresë e panjohur'},{status:404});
  const response=await fetch(layer.url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw new Error('Burimi nuk përgjigjet');
  const data:unknown=await response.json();
  if(!isValidData(data,layer.kind))throw new Error('GeoJSON i pavlefshëm');
  return Response.json(data,{headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({error:'Burimi nuk është i disponueshëm ose të dhënat janë të pavlefshme'},{status:502});}
}
