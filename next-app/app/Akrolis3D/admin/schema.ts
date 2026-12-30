import {defineArrayMember,defineField,defineType} from 'sanity';
import {initialDocument,kinds,safeUrl} from '../config';
const toggle=(name:string,title:string,initialValue=true,description?:string)=>defineField({name,title,type:'boolean',initialValue,description});
const numberField=(name:string,title:string,initialValue:number,min:number,max:number)=>defineField({name,title,type:'number',initialValue,validation:r=>r.required().min(min).max(max)});
export const akrolisLayer=defineType({
 name:'akrolisLayer',title:'Shtresë GIS',type:'object',
 fields:[
  defineField({name:'name',title:'Emri që shfaqet',type:'string',validation:r=>r.required().max(200)}),
  defineField({name:'group',title:'Grupi në panel',type:'string',initialValue:'Strukturat',validation:r=>r.required().max(100)}),
  defineField({name:'description',title:'Përshkrim',type:'text',rows:3,validation:r=>r.max(2000)}),
  toggle('enabled','Publiko shtresën',true,'Fike për ta hequr nga aplikacioni pa e fshirë konfigurimin.'),
  defineField({name:'kind',title:'Gjeometria GeoJSON',type:'string',initialValue:'Polygon',options:{list:kinds},validation:r=>r.required()}),
  defineField({name:'sourceType',title:'Lloji i burimit',type:'string',initialValue:'url',options:{layout:'radio',list:[{title:'API / URL GeoJSON',value:'url'},{title:'Skedar i ngarkuar (.geojson / .json)',value:'file'}]},validation:r=>r.required()}),
  defineField({name:'url',title:'URL publike HTTPS',type:'url',description:'Npoint.io ose URL GeoJSON publike me CORS. Mos vendos token ose çelësa privatë. CRS: EPSG:4326 (longitude, latitude).',hidden:({parent})=>parent?.sourceType==='file',validation:r=>r.custom((v,c)=>{const parent=c.parent as {sourceType?:string}|undefined;return parent?.sourceType==='file'||safeUrl(v)||'Vendos një URL HTTPS të vlefshme.';})}),
  defineField({name:'file',title:'Ngarko GeoJSON',type:'file',options:{accept:'.geojson,.json,application/geo+json,application/json'},hidden:({parent})=>parent?.sourceType!=='file',validation:r=>r.custom((v,c)=>{const parent=c.parent as {sourceType?:string}|undefined;return parent?.sourceType!=='file'||!!v?.asset||'Ngarko skedarin GeoJSON.';})}),
  defineField({name:'color',title:'Ngjyra (HEX)',type:'string',initialValue:'#65e3c0',validation:r=>r.required().regex(/^#[0-9a-fA-F]{6}$/)}),
  numberField('opacity','Opaciteti fillestar (%)',100,0,100),
  numberField('fillOpacity','Mbushja e poligonit (%)',48,0,100),
  numberField('width','Trashësia e vijës (px)',3,0.5,15),
  numberField('radius','Rrezja e simbolit të pikës (px)',7,1,30),
  toggle('dashed','Vijë e ndërprerë',false),
  toggle('visible','E dukshme në hapje'),
  toggle('legend','Shfaq në legjendë'),
  toggle('identify','Lejo identifikimin'),
  toggle('showTable','Shfaq tabelën e atributeve'),
  toggle('downloadable','Lejo shkarkimin',false,'Kontrollon butonat e eksportit, jo aksesin te të dhënat publike në rrjet.'),
  toggle('extrude','Volum ilustrues 3D (poligon / pikë)',false),
  numberField('height','Lartësia ilustruese 3D (m)',4,0,100),
 ],
 preview:{select:{title:'name',group:'group',kind:'kind',enabled:'enabled'},prepare({title,group,kind,enabled}){return {title:title||'Shtresë e re',subtitle:[enabled===false?'Joaktive':'Aktive',group,kind].filter(Boolean).join(' · ')}}}
});
export const akrolisSettings=defineType({
 name:'akrolisSettings',title:'Akrolis 3D',type:'document',
 initialValue:initialDocument,
 groups:[{name:'layers',title:'Shtresat',default:true},{name:'content',title:'Tekstet'},{name:'tools',title:'Harta dhe veglat'}],
 fields:[
  defineField({name:'layers',title:'Menaxho shtresat',type:'array',group:'layers',description:'Shto, hiq, dubliko dhe tërhiq shtresat për të ndryshuar renditjen. Publiko për t’i shfaqur në WebGIS. Maksimumi 100.',of:[defineArrayMember({type:'akrolisLayer'})],validation:r=>r.max(100)}),
  ...([{name:'title',title:'Titulli kryesor'},{name:'subtitle',title:'Nëntitulli'},{name:'projectTitle',title:'Titulli i projektit'},{name:'projectSubtitle',title:'Nëntitulli i projektit'}].map(({name,title})=>defineField({name,title,type:'string',group:'content',validation:r=>r.required().max(200)}))),
  defineField({name:'description',title:'Informacion për aplikacionin',type:'text',group:'content',validation:r=>r.max(5000)}),
  defineField({name:'base',title:'Harta bazë fillestare',type:'string',group:'tools',options:{list:[{title:'Reliev DEM',value:'relief'},{title:'Satelitore',value:'satellite'},{title:'OpenStreetMap',value:'street'},{title:'Topografike',value:'topo'},{title:'Pa hartë bazë',value:'blank'}]}}),
  ...[['start3d','Hap në 3D',false],['show3d','Lejo 3D',true],['showLegend','Shfaq legjendën',true],['showMeasure','Lejo matjet',true],['showIdentify','Lejo identifikimin',true],['showTable','Lejo tabelat',true],['showBasemap','Lejo ndryshimin e hartës bazë',true],['showExport','Lejo eksportet në aplikacion',true]].map(([name,title,value])=>defineField({name:String(name),title:String(title),type:'boolean',group:'tools',initialValue:Boolean(value)})),
 ],
 preview:{prepare:()=>({title:'Konfigurimi i Akrolis 3D'})}
});
