import { layers, apiUrl, isValidData } from '../../../../lib/layers';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const layer=layers.find(l=>l.id===id);
 if(!layer)return Response.json({error:'Shtresë e panjohur'},{status:404});
 try {
  const response=await fetch(apiUrl(id),{cache:'no-store',signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw new Error('Burimi nuk përgjigjet');
  const data:unknown=await response.json();
  if(!isValidData(data,layer.kind))throw new Error('GeoJSON i pavlefshëm');
  return Response.json(data,{headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({error:'Burimi nuk është i disponueshëm ose të dhënat janë të pavlefshme'},{status:502});}
}
