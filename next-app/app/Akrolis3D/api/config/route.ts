import {getSettings} from '../../cms';
export const dynamic='force-dynamic';
export async function GET(){
 try{return Response.json(await getSettings(),{headers:{'Cache-Control':'no-store'}});}
 catch{return Response.json({error:'Konfigurimi i publikuar nuk u ngarkua.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
