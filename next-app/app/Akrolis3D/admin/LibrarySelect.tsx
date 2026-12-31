'use client';
import {set,unset,useFormValue,type StringInputProps} from 'sanity';
export function LibrarySelect(props:StringInputProps){
 const field=props.path[props.path.length-1],models=useFormValue(['modelLibrary']),assets=useFormValue(['assets']);
 const kind=field==='modelKey'?'template':field==='assetKey'?'model':['textureKey','fillTextureKey','normalTextureKey','roughnessTextureKey'].includes(String(field))?'texture':'icon';
 const list=(kind==='template'?models:assets) as {_key?:string;name?:string;kind?:string}[]|undefined;
 const choices=(Array.isArray(list)?list:[]).filter(x=>x._key&&(kind==='template'||x.kind===kind));
 return <div style={{display:'grid',gap:6}}><select aria-label="Zgjidh nga biblioteka" value={props.value||''} disabled={props.readOnly} onChange={e=>props.onChange(e.target.value?set(e.target.value):unset())} style={{padding:9,border:'1px solid #89919d',borderRadius:5,color:'inherit',background:'transparent',width:'100%'}}><option value="">Pa zgjedhje / parazgjedhje</option>{props.value&&!choices.some(c=>c._key===props.value)&&<option value={props.value}>Nuk u gjet në bibliotekë</option>}{choices.map(x=><option key={x._key} value={x._key}>{x.name||x._key}</option>)}</select><small>{choices.length?'Zgjidh një element ekzistues.':'Shto fillimisht elemente në tab-in Biblioteka 2D / 3D.'}</small></div>;
}

