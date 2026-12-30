import {createClient,defineQuery} from 'next-sanity';
import {normalize} from './config';
const client=createClient({projectId:'ko1ud3ml',dataset:'production',apiVersion:'2026-09-20',useCdn:false,perspective:'published',stega:false});
const query=defineQuery('*[_id == "akrolis3d-settings" && _type == "akrolisSettings"][0]{title,subtitle,projectTitle,projectSubtitle,description,base,start3d,showLegend,showMeasure,showIdentify,showExport,show3d,showBasemap,showTable,layers[]{_key,name,kind,color,strokeColor,pointStrokeWidth,modelRadius,group,sourceType,url,"fileUrl":file.asset->url,description,enabled,visible,opacity,downloadable,identify,showTable,legend,extrude,height,radius,width,fillOpacity,dashed}}');
export async function getSettings(){return normalize(await client.fetch<unknown>(query,{}, {cache:'no-store'}));}
