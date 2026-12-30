import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2} from 'three';

export type WallVertex={x:number;z:number;ground:number};
/** Build one watertight, textured prism for a polygon footprint. The top is
 * horizontal at max sampled ground + nominal height; the lower perimeter
 * follows the DEM. Actual interior rings remain holes, never invented cavities.
 */
export function wallPrism(input:readonly (readonly WallVertex[])[],height:number):BufferGeometry{
 if(!Number.isFinite(height)||height<=0)throw Error('Lartësi muri e pavlefshme');
 const rings=input.map(r=>{
  const clean:WallVertex[]=[];
  for(const p of r){
   if(![p.x,p.z,p.ground].every(Number.isFinite))throw Error('Koordinatë e pavlefshme');
   const last=clean.at(-1);if(!last||last.x!==p.x||last.z!==p.z)clean.push(p);
  }
  if(clean.length>1&&clean[0].x===clean.at(-1)!.x&&clean[0].z===clean.at(-1)!.z)clean.pop();
  if(clean.length<3)throw Error('Unazë muri e pavlefshme');return clean;
 });
 if(!rings.length)throw Error('Gjurmë muri e pavlefshme');
 const verts=rings.flat(),roof=Math.max(...verts.map(p=>p.ground))+height;
 const faces=ShapeUtils.triangulateShape(rings[0].map(p=>new Vector2(p.x,p.z)),rings.slice(1).map(r=>r.map(p=>new Vector2(p.x,p.z))));
 if(!faces.length)throw Error('Gjurmë muri e patrekëndëzueshme');
 const positions:number[]=[],uvs:number[]=[];
 type V=[number,number,number,number,number];
 const v=(p:WallVertex,y:number,u=p.x/4,w=p.z/4):V=>[p.x,y,p.z,u,w];
 const tri=(a:V,b:V,c:V)=>{for(const p of [a,b,c]){positions.push(p[0],p[1],p[2]);uvs.push(p[3],p[4]);}};
 for(const face of faces){
  let [a,b,c]=face.map(i=>verts[i]);
  // XZ clockwise produces an upward normal in Three's Y-up world.
  if((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)>0)[b,c]=[c,b];
  tri(v(a,roof),v(b,roof),v(c,roof));
  tri(v(c,c.ground),v(b,b.ground),v(a,a.ground));
 }
 for(let ri=0;ri<rings.length;ri++){
  const r=rings[ri];let signed=0,dist=0;
  for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];signed+=a.x*b.z-b.x*a.z;}
  const forward=(signed>0)===(ri===0);
  for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length],next=dist+Math.hypot(b.x-a.x,b.z-a.z);
   const ab=v(a,a.ground,dist/4,a.ground/4),at=v(a,roof,dist/4,roof/4),bb=v(b,b.ground,next/4,b.ground/4),bt=v(b,roof,next/4,roof/4);
   if(forward){tri(ab,at,bt);tri(ab,bt,bb);}else{tri(ab,bt,at);tri(ab,bb,bt);}
   dist=next;
  }
 }
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setAttribute('uv',new Float32BufferAttribute(uvs,2));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
