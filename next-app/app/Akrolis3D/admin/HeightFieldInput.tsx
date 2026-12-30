'use client';
import {set,unset,useFormValue,type StringInputProps} from 'sanity';
type Field={name?:string;label?:string};
export function HeightFieldInput(props:StringInputProps){
 const fields=useFormValue([...props.path.slice(0,-1),'attributeFields']) as Field[]|undefined;
 const choices=(Array.isArray(fields)?fields:[]).filter(f=>typeof f.name==='string'&&f.name.trim());
 const choose=(value:string)=>props.onChange(value?set(value):unset());
 return <div style={{display:'grid',gap:8}}>
  <select aria-label="Zgjidh fushën e lartësisë" value={props.value||''} disabled={props.readOnly} onChange={e=>choose(e.target.value)} style={{padding:9,border:'1px solid #89919d',borderRadius:5,color:'inherit',background:'transparent',width:'100%'}}>
   <option value="">Lartësi ilustruese (pa fushë)</option>
   {props.value&&!choices.some(f=>f.name===props.value)&&<option value={props.value}>{props.value} (manuale)</option>}
   {choices.map(f=><option key={f.name} value={f.name}>{f.label&&f.label!==f.name?f.label+' ('+f.name+')':f.name}</option>)}
  </select>
  <details><summary>Vendos emrin e fushës manualisht</summary><input aria-label="Emri origjinal i fushës" value={props.value||''} maxLength={250} disabled={props.readOnly} onChange={e=>choose(e.target.value)} placeholder="p.sh. 3D" style={{padding:8,marginTop:6,width:'100%',boxSizing:'border-box',color:'inherit',background:'transparent',border:'1px solid #89919d',borderRadius:5}}/></details>
  {!choices.length&&<small>Te Tabela e atributeve, zgjidh Lexo fushat nga burimi për të plotësuar listën.</small>}
 </div>;
}
