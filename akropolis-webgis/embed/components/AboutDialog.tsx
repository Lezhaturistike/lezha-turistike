import {useEffect} from 'react';
import {Landmark,X,ExternalLink} from 'lucide-react';
import type {Settings} from '../lib/layers';

function NamedLink({name,url}:{name:string;url?:string}){
 return url?<a className="about-link" href={url} target="_blank" rel="noopener noreferrer">{name}<ExternalLink size={13} aria-hidden="true"/></a>:<strong>{name}</strong>;
}
function Logo({src,alt,url}:{src:string;alt:string;url?:string}){
 const image=<img src={src} alt={alt} loading="lazy" className="about-logo"/>;
 return url?<a className="about-logo-link" href={url} target="_blank" rel="noopener noreferrer" title={alt}>{image}</a>:image;
}
export default function AboutDialog({settings,onClose}:{settings:Settings;onClose:()=>void}){
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[onClose]);
 return <div className="modal-backdrop" onClick={onClose}>
  <section className="info-modal about-dialog" role="dialog" aria-modal="true" aria-labelledby="about-title" onClick={e=>e.stopPropagation()}>
   <div className="widget-title"><Landmark size={20} aria-hidden="true"/><span id="about-title">{settings.aboutTitle}</span><button className="icon-btn" onClick={onClose} title="Mbyll" aria-label="Mbyll informacionin"><X/></button></div>
   {settings.description&&<p className="about-intro">{settings.description}</p>}
   {settings.aboutSections.map(s=><div className="about-section" key={s.key}>{s.title&&<h3>{s.title}</h3>}{s.body&&<p>{s.body}</p>}</div>)}
   {settings.aboutAuthors.length>0&&<div className="about-section"><h3>Autorët dhe kontribuesit</h3><ul className="about-entries">{settings.aboutAuthors.map(a=><li key={a.key}><NamedLink name={a.name} url={a.url}/>{(a.role||a.affiliation)&&<p>{[a.role,a.affiliation].filter(Boolean).join(' · ')}</p>}</li>)}</ul></div>}
   {settings.aboutInstitutions.length>0&&<div className="about-section"><h3>Institucionet dhe partnerët</h3><ul className="about-entries">{settings.aboutInstitutions.map(i=><li key={i.key} className="about-institution">{i.logoUrl&&<Logo src={i.logoUrl} alt={i.alt} url={i.url}/>}<div><NamedLink name={i.name} url={i.url}/>{i.description&&<p>{i.description}</p>}</div></li>)}</ul></div>}
   {settings.aboutLogos.length>0&&<div className="about-section"><h3>Logot</h3><div className="about-logo-grid">{settings.aboutLogos.map(l=><div key={l.key}><Logo src={l.logoUrl} alt={l.alt} url={l.url}/>{l.name&&<small>{l.name}</small>}</div>)}</div></div>}
   {settings.aboutReferences.length>0&&<div className="about-section"><h3>Referencat dhe lidhjet</h3><ul className="about-entries">{settings.aboutReferences.map(r=><li key={r.key}><NamedLink name={r.title} url={r.url}/>{r.description&&<p>{r.description}</p>}</li>)}</ul></div>}
   {settings.aboutCopyright&&<div className="about-section"><h3>Të drejtat e autorit dhe licenca</h3><p>{settings.aboutCopyright}</p></div>}
   <button className="wide-button" onClick={onClose}>Mbyll</button>
  </section>
 </div>;
}
