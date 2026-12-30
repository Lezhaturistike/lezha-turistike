const root='/akrolis3d-app/terrain-assets/';
type Entry={path:string;sha256:string;base64:string};
let indexPromise:Promise<Record<string,string>>|undefined;
const archives=new Map<string,Promise<Map<string,Entry>>>();
async function index(){
 if(!indexPromise)indexPromise=fetch(root+'index.json').then(r=>{if(!r.ok)throw Error('Indeksi DEM mungon');return r.json();});
 return indexPromise;
}
async function getArchive(name:string){
 if(!archives.has(name)){
  const p=(async()=>{
   const r=await fetch(root+name);if(!r.ok)throw Error('Arkivi DEM mungon');
   const raw=await r.arrayBuffer();const b=new Uint8Array(raw);
   const entries:Entry[]=b[0]===31&&b[1]===139?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(raw));
   return new Map(entries.map(e=>[e.path.replace(/^public\//,''),e]));
  })();
  archives.set(name,p);p.catch(()=>archives.delete(name));
 }
 return archives.get(name)!;
}
export async function tileBytes(path:string):Promise<ArrayBuffer>{
 const clean=path.replace(/^\//,'');const name=(await index())[clean];if(!name)throw Error('Jashtë mbulimit DEM');
 const entry=(await getArchive(name)).get(clean);if(!entry)throw Error('Tile DEM mungon');
 const decoded=atob(entry.base64),buf=new Uint8Array(decoded.length);
 for(let i=0;i<decoded.length;i++)buf[i]=decoded.charCodeAt(i);
 return buf.buffer;
}
