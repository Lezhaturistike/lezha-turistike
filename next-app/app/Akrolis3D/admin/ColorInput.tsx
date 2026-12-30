'use client';
import {set,unset,type StringInputProps} from 'sanity';

const palette=['#e8bf63','#f2a66e','#ff786f','#bb9ae8','#65e3c0','#70baff','#f4d984','#ffffff','#10232e','#22c55e','#ef4444','#2563eb'];
export function ColorInput(props:StringInputProps){
 const color=typeof props.value==='string'&&/^#[0-9a-f]{6}$/i.test(props.value)?props.value:'#65e3c0';
 return <div style={{display:'grid',gap:10}}>
  <div style={{display:'flex',alignItems:'center',gap:12}}>
   <input type="color" aria-label="Zgjidh ngjyrën vizualisht" disabled={props.readOnly} value={color} onChange={e=>props.onChange(set(e.currentTarget.value))} style={{width:54,height:42,padding:2,border:'1px solid #89919d',borderRadius:5,background:'transparent',cursor:'pointer'}}/>
   <div style={{flex:1,minWidth:0}}>{props.renderDefault(props)}</div>
  </div>
  <div aria-label="Paleta e ngjyrave" style={{display:'flex',gap:6,flexWrap:'wrap'}}>{palette.map(c=><button key={c} type="button" title={c} aria-label={'Zgjidh '+c} aria-pressed={color.toLowerCase()===c} disabled={props.readOnly} onClick={()=>props.onChange(set(c))} style={{width:28,height:28,background:c,border:'1px solid #89919d',borderRadius:5,outline:color.toLowerCase()===c?'2px solid #4f76e9':'none',outlineOffset:2,cursor:'pointer'}}/>)}</div>
  {props.schemaType.name==='string'&&props.value&&<button type="button" disabled={props.readOnly} onClick={()=>props.onChange(unset())} style={{justifySelf:'start',fontSize:12,padding:'4px 8px',border:'1px solid #89919d',borderRadius:4,background:'transparent',color:'inherit'}}>Pastro ngjyrën</button>}
 </div>;
}
