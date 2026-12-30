import type {ProfilePoint} from '../lib/terrain';
export default function Profile({points}:{points:ProfilePoint[]}){
 const zMin=Math.min(...points.map(p=>p.elevation)),zMax=Math.max(...points.map(p=>p.elevation)),span=Math.max(1,zMax-zMin),total=points.at(-1)?.distance??1;
 const coords=points.map(p=>[34+230*p.distance/Math.max(total,1),82-59*(p.elevation-zMin)/span]);
 const d=coords.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
 return <div className="profile"><div className="profile-heading">Profili DEM <small>lartësi pa ekzagjerim</small></div><svg viewBox="0 0 286 110" role="img" aria-label={'Profil lartësor nga '+zMin.toFixed(1)+' deri '+zMax.toFixed(1)+' metra'}><path d="M34 23V82H264" stroke="#7c919c" fill="none"/><path d={d+' L264 82 L34 82 Z'} fill="#70d5bd25"/><path d={d} stroke="#70d5bd" strokeWidth="2" fill="none"/><g fill="#b4c5cc" fontSize="9"><text x="29" y="26" textAnchor="end">{zMax.toFixed(1)}</text><text x="29" y="85" textAnchor="end">{zMin.toFixed(1)}</text><text x="34" y="99">0 m</text><text x="264" y="99" textAnchor="end">{total.toFixed(1)} m</text></g></svg><div className="profile-summary"><span>Min. {zMin.toFixed(1)} m</span><span>Maks. {zMax.toFixed(1)} m</span></div></div>;
}
