import {defineArrayMember,defineField,defineType} from 'sanity';
import {initialDocument,aboutSeed,kinds,safeUrl} from '../config';
import {ColorInput} from './ColorInput';
import {advancedLayerField,assetLibraryField,modelLibraryField,placementsField} from './advancedSchema';
import {HeightFieldInput} from './HeightFieldInput';
import {AttributeFieldsInput} from './AttributeFieldsInput';
const toggle=(name:string,title:string,initialValue=true,description?:string,fieldset='permissions')=>defineField({name,title,type:'boolean',initialValue,description,fieldset});
const numberField=(name:string,title:string,initialValue:number,min:number,max:number,fieldset='style')=>defineField({name,title,type:'number',initialValue,fieldset,validation:r=>r.required().min(min).max(max)});
export const akrolisLayer=defineType({
 name:'akrolisLayer',title:'Shtresë GIS',type:'object',
 initialValue:{group:'Strukturat',kind:'Polygon',sourceType:'url',enabled:true,color:'#65e3c0',opacity:100,fillOpacity:48,width:3,radius:7,pointStrokeWidth:2,dashed:false,visible:true,legend:true,identify:true,showTable:true,tableFieldMode:'all',popupFieldMode:'all',attributeFields:[],showRowNumber:true,showGeometryColumn:true,showPopupMetrics:true,downloadable:false,extrude:false,height:4,modelRadius:3},
 fieldsets:[
  {name:'basic',title:'Emri dhe klasifikimi',options:{collapsible:true,collapsed:false}},
  {name:'source',title:'Burimi i të dhënave',options:{collapsible:true,collapsed:false}},
  {name:'style',title:'Simbologjia dhe ngjyrat',options:{collapsible:true,collapsed:false}},
  {name:'permissions',title:'Dukshmëria dhe lejet e përdorimit',options:{collapsible:true,collapsed:false}},
  {name:'attributes',title:'Tabela e atributeve dhe identifikimi',options:{collapsible:true,collapsed:false}},
  {name:'advanced',title:'Simbologjia e avancuar 2D / 3D',options:{collapsible:true,collapsed:true}},
  {name:'model',title:'Modeli 3D dhe lartësia',options:{collapsible:true,collapsed:true}}
 ],
 fields:[
  defineField({name:'name',fieldset:'basic',title:'Emri që shfaqet',type:'string',validation:r=>r.required().max(200)}),
  defineField({name:'group',fieldset:'basic',title:'Grupi në panel',type:'string',initialValue:'Strukturat',validation:r=>r.required().max(100)}),
  defineField({name:'description',fieldset:'basic',title:'Përshkrim',type:'text',rows:3,validation:r=>r.max(2000)}),
  toggle('enabled','Publiko shtresën',true,'Fike për ta hequr nga aplikacioni pa e fshirë konfigurimin.','basic'),
  defineField({name:'kind',fieldset:'source',title:'Gjeometria GeoJSON',type:'string',initialValue:'Polygon',options:{list:kinds},validation:r=>r.required()}),
  defineField({name:'sourceType',fieldset:'source',title:'Lloji i burimit',type:'string',initialValue:'url',options:{layout:'radio',list:[{title:'API / URL GeoJSON',value:'url'},{title:'Skedar i ngarkuar (.geojson / .json)',value:'file'}]},validation:r=>r.required()}),
  defineField({name:'url',fieldset:'source',title:'URL publike HTTPS',type:'url',description:'Npoint.io ose URL GeoJSON publike me CORS. Mos vendos token ose çelësa privatë. CRS: EPSG:4326 (longitude, latitude). Për burimet origjinale, në rast ndërprerjeje përdoren kopjet rezervë kur janë të disponueshme. Ky status teknik nuk shfaqet në hartën publike.',hidden:({parent})=>parent?.sourceType==='file',validation:r=>r.custom((v,c)=>{const parent=c.parent as {sourceType?:string}|undefined;return parent?.sourceType==='file'||safeUrl(v)||'Vendos një URL HTTPS të vlefshme.';})}),
  defineField({name:'file',fieldset:'source',title:'Ngarko GeoJSON',type:'file',options:{accept:'.geojson,.json,application/geo+json,application/json'},hidden:({parent})=>parent?.sourceType!=='file',validation:r=>r.custom((v,c)=>{const parent=c.parent as {sourceType?:string}|undefined;return parent?.sourceType!=='file'||!!v?.asset||'Ngarko skedarin GeoJSON.';})}),
  defineField({name:'color',fieldset:'style',title:'Ngjyra kryesore / mbushja',type:'string',initialValue:'#65e3c0',description:'Zgjidh nga paleta, përdor zgjedhësin vizual ose shkruaj kodin HEX.',components:{input:ColorInput},validation:r=>r.required().regex(/^#[0-9a-fA-F]{6}$/)}),
  defineField({name:'strokeColor',fieldset:'style',title:'Ngjyra e konturit (opsionale)',type:'string',description:'Për poligone dhe pika. Bosh = ngjyra automatike.',components:{input:ColorInput},validation:r=>r.regex(/^#[0-9a-fA-F]{6}$/)}),
  numberField('pointStrokeWidth','Trashësia e konturit të pikës (px)',2,0,15),
  numberField('opacity','Opaciteti fillestar (%)',100,0,100),
  numberField('fillOpacity','Mbushja e poligonit (%)',48,0,100),
  numberField('width','Trashësia e vijës (px)',3,0.5,15),
  numberField('radius','Rrezja e simbolit të pikës (px)',7,1,30),
  toggle('dashed','Vijë e ndërprerë',false,undefined,'style'),
  toggle('visible','E dukshme në hapje'),
  toggle('legend','Shfaq në legjendë'),
  toggle('identify','Lejo identifikimin'),
  toggle('showTable','Shfaq tabelën e atributeve',true,'Fike për të fshehur tabelën dhe fushat atributive në identifikim për këtë shtresë. Matjet e llogaritura menaxhohen veçmas.','attributes'),
  defineField({name:'tableFieldMode',title:'Fushat në tabelë',type:'string',fieldset:'attributes',initialValue:'all',options:{layout:'radio',list:[{title:'Automatik – përfshi edhe fushat e reja',value:'all'},{title:'Vetëm fushat e zgjedhura',value:'selected'}]},description:'Në të dyja mënyrat respektohen kutitë e zgjedhura për fushat e konfiguruara.'}),
  defineField({name:'popupFieldMode',title:'Fushat në identifikimin e objektit',type:'string',fieldset:'attributes',initialValue:'all',options:{layout:'radio',list:[{title:'Automatik – përfshi edhe fushat e reja',value:'all'},{title:'Vetëm fushat e zgjedhura',value:'selected'}]}}),
  defineField({name:'attributeFields',title:'Konfiguro fushat dhe renditjen',type:'array',fieldset:'attributes',description:'Lexo automatikisht fushat nga burimi ose shto një fushë me emrin origjinal. Ndrysho etiketën, shfaqjen në tabelë/identifikim dhe tërhiq elementet për renditje. Nuk ndryshon atributet ose eksportin GeoJSON.',components:{input:AttributeFieldsInput},validation:r=>r.max(300).custom(items=>{const names=(items??[]).map(i=>(i as {name?:string}).name).filter(Boolean);return new Set(names).size===names.length||'Mos e përsërit të njëjtën fushë.';}),of:[
   defineArrayMember({name:'akrolisAttributeField',type:'object',title:'Fushë atributi',initialValue:{inTable:true,inPopup:true},fields:[
    defineField({name:'name',title:'Emri origjinal i fushës (saktësisht si në GeoJSON)',type:'string',validation:r=>r.required().max(250).custom(v=>!!v?.trim()||'Vendos emrin e fushës.')}),
    defineField({name:'label',title:'Emri që shfaqet / alias',type:'string',description:'Bosh = emri origjinal.',validation:r=>r.max(200)}),
    defineField({name:'inTable',title:'Shfaq në tabelë',type:'boolean',initialValue:true}),
    defineField({name:'inPopup',title:'Shfaq në identifikimin e objektit',type:'boolean',initialValue:true})
   ],preview:{select:{title:'name',label:'label',inTable:'inTable',inPopup:'inPopup'},prepare({title,label,inTable,inPopup}){return {title:label||title||'Fushë e re',subtitle:[title,inTable===false?'Pa tabelë':'Tabelë ✓',inPopup===false?'Pa identifikim':'Identifikim ✓'].filter(Boolean).join(' · ')}}}})
  ]}),
  toggle('showRowNumber','Shfaq numrin rendor në tabelë',true,undefined,'attributes'),
  toggle('showGeometryColumn','Shfaq kolonën e llojit të gjeometrisë',true,undefined,'attributes'),
  toggle('showPopupMetrics','Shfaq matjet e llogaritura në identifikim',true,'Gjatësia, sipërfaqja, perimetri ose koordinatat, sipas gjeometrisë.','attributes'),
  toggle('downloadable','Lejo shkarkimin',false,'Kontrollon butonat e eksportit, jo aksesin te të dhënat publike në rrjet.'),
  toggle('extrude','Shfaq volumin 3D (poligon / pikë)',false,undefined,'model'),
  defineField({name:'heightField',title:'Lartësia 3D nga fusha atributive (m)',type:'string',fieldset:'model',description:'Zgjidh fushën e lartësisë relative në metra (jo kuotën absolute Z). Pa fushë, ose kur vlera mungon, është negative apo jonumerike, përdoret lartësia ilustruese më poshtë. Vlerat e vlefshme nuk shkallëzohen nga kontrolli ilustrues. Për modele nga biblioteka përdor fushën e lartësisë në simbologjinë e avancuar.',hidden:({parent})=>!['Polygon','MultiPolygon'].includes(parent?.kind),components:{input:HeightFieldInput},validation:r=>r.max(250)}),
  numberField('height','Lartësia ilustruese / rezervë 3D (m)',4,0,100,'model'),
  numberField('modelRadius','Rrezja e volumit të pikës (m)',3,0.5,100,'model'),advancedLayerField,
 ],
 preview:{select:{title:'name',group:'group',kind:'kind',enabled:'enabled',downloadable:'downloadable'},prepare({title,group,kind,enabled,downloadable}){return {title:title||'Shtresë e re',subtitle:[enabled===false?'Joaktive':'Aktive',group,kind,downloadable?'Eksport ✓':'Pa eksport'].filter(Boolean).join(' · ')}}}
});
const aboutText=(name:string,title:string,required=false,max=200)=>defineField({name,title,type:'string',validation:r=>required?r.required().max(max):r.max(max)});
const aboutLong=(name:string,title:string,required=false,max=5000)=>defineField({name,title,type:'text',rows:4,validation:r=>required?r.required().max(max):r.max(max)});
const aboutLink=()=>defineField({name:'url',title:'Lidhja (HTTPS, opsionale)',type:'url',validation:r=>r.custom(v=>!v||safeUrl(v)||'Vendos një URL HTTPS të vlefshme.')});
const aboutLogo=(required=false)=>defineField({name:'logo',title:'Logo / imazh',type:'image',options:{hotspot:false},validation:r=>required?r.required():r});
export const akrolisSettings=defineType({
 name:'akrolisSettings',title:'Akrolis 3D',type:'document',
 initialValue:initialDocument,
 groups:[{name:'layers',title:'Shtresat',default:true},{name:'content',title:'Tekstet'},{name:'about',title:'Rreth Akrolis'},{name:'library',title:'Biblioteka 2D / 3D'},{name:'placements',title:'Objektet 3D individuale'},{name:'tools',title:'Harta dhe veglat'}],
 fields:[
  assetLibraryField,modelLibraryField,placementsField,
  defineField({name:'layers',title:'Menaxho shtresat',type:'array',group:'layers',description:'Shto, hiq, dubliko dhe tërhiq shtresat për të ndryshuar renditjen. Publiko për t’i shfaqur në WebGIS. Maksimumi 100.',of:[defineArrayMember({type:'akrolisLayer'})],validation:r=>r.max(100)}),
  ...([{name:'title',title:'Titulli kryesor'},{name:'subtitle',title:'Nëntitulli'},{name:'projectTitle',title:'Titulli i projektit'},{name:'projectSubtitle',title:'Nëntitulli i projektit'}].map(({name,title})=>defineField({name,title,type:'string',group:'content',validation:r=>r.required().max(200)}))),
  defineField({name:'showAbout',title:'Shfaq butonin e informacionit në hartë',type:'boolean',group:'about',initialValue:true}),
  defineField({name:'aboutTitle',title:'Titulli i dritares',type:'string',group:'about',initialValue:aboutSeed.aboutTitle,validation:r=>r.required().max(200)}),
  defineField({name:'description',title:'Përshkrimi i projektit',type:'text',group:'about',rows:4,validation:r=>r.max(5000)}),
  defineField({name:'aboutSections',title:'Seksionet e informacionit teknik',description:'Ndrysho titullin dhe tekstin e çdo seksioni, shto të reja, fshi ose tërhiq për renditje. Burimet, CRS, DEM dhe hartat bazë janë të paraplotësuara.',type:'array',group:'about',initialValue:aboutSeed.aboutSections,validation:r=>r.max(30),of:[
   defineArrayMember({name:'akrolisAboutSection',title:'Seksion informacioni',type:'object',fields:[aboutText('title','Titulli i seksionit',true),aboutLong('body','Përmbajtja',true)],preview:{select:{title:'title',subtitle:'body'}}})
  ]}),
  defineField({name:'aboutAuthors',title:'Autorët dhe kontribuesit',type:'array',group:'about',description:'Emri, roli, institucioni dhe lidhja e secilit autor. Nuk shfaqet në hartë nëse lihet bosh.',validation:r=>r.max(30),of:[
   defineArrayMember({name:'akrolisAboutAuthor',title:'Autor / kontribues',type:'object',fields:[aboutText('name','Emri dhe mbiemri',true),aboutText('role','Roli / titulli'),aboutText('affiliation','Institucioni'),aboutLink()],preview:{select:{title:'name',subtitle:'role'}}})
  ]}),
  defineField({name:'aboutInstitutions',title:'Institucionet dhe partnerët',type:'array',group:'about',description:'Shto institucionin, përshkrimin, faqen zyrtare dhe logon nëse ke të drejtë ta përdorësh.',validation:r=>r.max(30),of:[
   defineArrayMember({name:'akrolisAboutInstitution',title:'Institucion / partner',type:'object',fields:[aboutText('name','Emri i institucionit',true),aboutLong('description','Roli / përshkrimi',false,2000),aboutLink(),aboutLogo(),aboutText('alt','Teksti alternativ i logos')],preview:{select:{title:'name',media:'logo'}}})
  ]}),
  defineField({name:'aboutLogos',title:'Logot shtesë',type:'array',group:'about',description:'Ngarko logo me të drejta përdorimi. Mund të shtosh një lidhje për secilën logo.',validation:r=>r.max(30),of:[
   defineArrayMember({name:'akrolisAboutLogo',title:'Logo',type:'object',fields:[aboutText('name','Emri / etiketa e logos',true),aboutLogo(true),aboutText('alt','Teksti alternativ',true),aboutLink()],preview:{select:{title:'name',media:'logo'}}})
  ]}),
  defineField({name:'aboutReferences',title:'Referencat dhe lidhjet',type:'array',group:'about',validation:r=>r.max(30),of:[
   defineArrayMember({name:'akrolisAboutReference',title:'Referencë',type:'object',fields:[aboutText('title','Titulli i referencës',true),aboutLong('description','Përshkrimi / citimi',false,2000),aboutLink()],preview:{select:{title:'title',subtitle:'url'}}})
  ]}),
  defineField({name:'aboutCopyright',title:'Të drejtat e autorit, licenca dhe atribuimi',type:'text',group:'about',description:'Shkruaj informacionin e saktë mbi autorësinë, licencat dhe kushtet e përdorimit.',rows:4,validation:r=>r.max(5000)}),
  defineField({name:'base',title:'Harta bazë fillestare',type:'string',group:'tools',options:{list:[{title:'Reliev DEM',value:'relief'},{title:'Satelitore',value:'satellite'},{title:'OpenStreetMap',value:'street'},{title:'Topografike',value:'topo'},{title:'Pa hartë bazë',value:'blank'}]}}),
  ...[['start3d','Hap në 3D',false],['show3d','Lejo 3D',true],['showLegend','Shfaq legjendën',true],['showMeasure','Lejo matjet',true],['showIdentify','Lejo identifikimin',true],['showTable','Lejo tabelat dhe atributet në identifikim',true],['showBasemap','Lejo ndryshimin e hartës bazë',true],['showExport','Lejo eksportet në aplikacion',true]].map(([name,title,value])=>defineField({name:String(name),title:String(title),type:'boolean',group:'tools',initialValue:Boolean(value)})),
 ],
 preview:{prepare:()=>({title:'Konfigurimi i Akrolis 3D'})}
});

