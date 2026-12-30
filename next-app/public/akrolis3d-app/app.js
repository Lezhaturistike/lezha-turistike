(async()=>{
  try {
    const response=await fetch('./app.bundle.js.gz');
    if(!response.ok)throw new Error('Aplikacioni nuk u ngarkua');
    const bytes=await response.arrayBuffer();
    const raw=new Uint8Array(bytes);
    const source=raw[0]===31&&raw[1]===139?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes;
    const url=URL.createObjectURL(new Blob([source],{type:'application/javascript'}));
    await import(url);
    // Retain the blob URL for this document's lifetime.
  }catch(error){
    const root=document.getElementById('root');
    root.textContent='Aplikacioni nuk u ngarkua. Rifresko faqen ose përdor një shfletues modern.';
    root.style.padding='24px';
    console.error(error);
  }
})();
