'use client';
import {useRef,useState} from 'react';
import {type ArrayOfObjectsInputProps,PatchEvent,set,useFormValue} from 'sanity';
import {discoverAttributeNames,safeUrl} from '../config';
type Field={_key:string;_type:string;name?:string;label?:string;inTable?:boolean;inPopup?:boolean};
type Parent={url?:string;sourceType?:string;file?:{asset?:{_ref?:string}};tableFieldMode?:string;popupFieldMode?:string};
const buttonStyle={padding:'7px 10px',border:'1px solid #89919d',borderRadius:5,background:'transparent',color:'inherit',cursor:'pointer',fontSize:13};
function sourceUrl(parent:Parent|undefined){
 if(parent?.sourceType==='file'){
  const m=parent.file?.asset?._ref?.match(/^file-([a-f0-9]+)-([a-z0-9]+)$/i);
  return m?'https://cdn.sanity.io/files/ko1ud3ml/production/'+m[1]+'.'+m[2]:undefined;
 }
 return safeUrl(parent?.url)?parent.url:undefined;
}
export function AttributeFieldsInput(props:ArrayOfObjectsInputProps){
 const parent=useFormValue(props.path.slice(0,-1)) as Parent|undefined;
 const values=(props.value??[]) as Field[];
 const latest=useRef({values,parent});latest.current={values,parent};
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false);
 const url=sourceUrl(parent);
 async function load(){
  if(!url)return;setBusy(true);setFailed(false);setMessage('');
  try{
   const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error('Burimi nuk u hap.');
   const size=Number(response.headers.get('content-length')||0);if(size>20000000)throw Error('Skedari është shumë i madh për lexim automatik.');
   const raw=await response.json();
   if(raw?.type!=='FeatureCollection'||!Array.isArray(raw.features))throw Error('Burimi nuk është GeoJSON FeatureCollection.');
   if(sourceUrl(latest.current.parent)!==url)throw Error('Burimi ndryshoi. Provo përsëri.');
   const fields=discoverAttributeNames(raw.features);
   const current=latest.current.values,existing=new Set(current.map(f=>f.name));
   const found=fields.filter(name=>!existing.has(name));const capacity=Math.max(0,300-current.length);
   const additions=found.slice(0,capacity).map(name=>({_key:crypto.randomUUID().replaceAll('-',''),_type:'akrolisAttributeField',name,label:'',inTable:!current.length||latest.current.parent?.tableFieldMode!=='selected',inPopup:!current.length||latest.current.parent?.popupFieldMode!=='selected'}));
   if(additions.length)props.onChange(set([...current,...additions]));
   setMessage(fields.length+' fusha u gjetën · '+additions.length+' u shtuan.'+(found.length>capacity?' U arrit kufiri prej 300 fushash.':''));
  }catch(e){setFailed(true);setMessage((e instanceof Error?e.message:'Burimi nuk u lexua.')+' Mund t’i shtosh fushat manualisht. Kontrollo URL-në dhe CORS.');}
  finally{setBusy(false);}
 }
 function bulk(key:'inTable'|'inPopup',checked:boolean){
  if(!values.length)return;
  props.onChange(PatchEvent.from(values.map(f=>set(checked,[{_key:f._key},key]))));
 }
 function toggle(key:'inTable'|'inPopup',id:string,checked:boolean){props.onChange(set(checked,[{_key:id},key]));}
 return <div style={{display:'grid',gap:12}}>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
   <button type="button" style={{...buttonStyle,fontWeight:600}} disabled={props.readOnly||busy||!url} onClick={()=>void load()}>{busy?'Duke lexuar…':'Lexo fushat nga burimi'}</button>
   {!url&&<small>Plotëso fillimisht URL-në ose ngarko GeoJSON.</small>}
  </div>
  {message&&<div role="status" style={{fontSize:13,color:failed?'#b45309':'inherit'}}>{message}</div>}
  {values.length>0&&<div style={{border:'1px solid #89919d',borderRadius:6,padding:10,display:'grid',gap:8}}>
   <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
    <button type="button" style={buttonStyle} disabled={props.readOnly} onClick={()=>bulk('inTable',true)}>Të gjitha në tabelë</button>
    <button type="button" style={buttonStyle} disabled={props.readOnly} onClick={()=>bulk('inTable',false)}>Asnjë në tabelë</button>
    <button type="button" style={buttonStyle} disabled={props.readOnly} onClick={()=>bulk('inPopup',true)}>Të gjitha në identifikim</button>
    <button type="button" style={buttonStyle} disabled={props.readOnly} onClick={()=>bulk('inPopup',false)}>Asnjë në identifikim</button>
   </div>
   <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 76px 100px',gap:6,fontSize:12,fontWeight:600}}><span>Fusha / alias</span><span>Tabela</span><span>Identifikimi</span></div>
   <div style={{maxHeight:280,overflowY:'auto',display:'grid',gap:5}}>
    {values.map(f=><div key={f._key} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 76px 100px',alignItems:'center',gap:6,borderTop:'1px solid #89919d40',padding:'4px 0',fontSize:13}}>
      <span style={{overflowWrap:'anywhere'}}>{f.label||f.name||'Fushë e re'}{f.label&&f.name&&f.label!==f.name&&<small style={{display:'block',opacity:.75}}>{f.name}</small>}</span>
      <input type="checkbox" aria-label={'Tabela: '+(f.name||f._key)} disabled={props.readOnly} checked={f.inTable!==false} onChange={e=>toggle('inTable',f._key,e.target.checked)}/>
      <input type="checkbox" aria-label={'Identifikimi: '+(f.name||f._key)} disabled={props.readOnly} checked={f.inPopup!==false} onChange={e=>toggle('inPopup',f._key,e.target.checked)}/>
    </div>)}
   </div>
   <small>Për të ndryshuar aliasin ose renditjen, hap ose tërhiq elementet në listën më poshtë.</small>
  </div>}
  {props.renderDefault(props)}
 </div>;
}
