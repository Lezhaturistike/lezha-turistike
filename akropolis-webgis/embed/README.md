# Akrolis 3D – integrim i izoluar në Lezha Turistike

URL: /Akrolis3D. Next.js e hap aplikacionin në një iframe same-origin në të gjithë ekranin, që stilet dhe paketat e portalit të mos ndryshojnë.
- Faqja: next-app/app/Akrolis3D/page.tsx
- API specifike: next-app/app/Akrolis3D/api/layers/[id]/route.ts
- Statiket: next-app/public/akrolis3d-app/
- Kodi i këtij bundle-i gjendet këtu. Përdor varësitë e projektit Akrolis (React, MapLibre, Turf, proj4, lucide-react). Për rindërtim: nga akropolis-webgis ekzekuto `npx esbuild embed/entry.tsx --bundle --minify --format=esm --jsx=automatic --target=es2022 --define:process.env.NODE_ENV=\"production\" --outfile=../next-app/public/akrolis3d-app/app.generated.js` dhe kompresoje JS si `app.bundle.js.gz` (gzip), vendos CSS të gjeneruar si app.css. Ruaj loader-in app.js. 
- Arkivat DEM/reliev përmbajnë të njëjtat të dhëna të përdorura në projektin e pavarur; index.json hartëzon secilin tile në arkivin përkatës. Shfletuesi i dekompreson sipas nevojës. Nuk ka varësi të reja në package.json të portalit.
- Kërkon browser modern me DecompressionStream, WebGL dhe JavaScript modules.

## Administrimi
- Studio: /Akrolis3D/admin. Zgjidh Shtresat dhe konfigurimi; shto ose zgjidh shtresën, plotëso burimin, ngjyrat, simbologjinë, dukshmërinë, lejet dhe volumin 3D. Kliko Publish, pastaj Rifresko në hartë.
- Eksporti është leje e ndërfaqes, jo privatizim i URL-ve publike. GeoJSON duhet të jetë EPSG:4326 (longitude, latitude) dhe URL-të e jashtme duhet të lejojnë CORS.


## Simbologjia e avancuar 2D/3D
Në Studio, në Bibliotekën 2D/3D ngarko simbole, tekstura ose GLB/GLTF me burime të integruara dhe krijo modele. Në shtresë zgjidh stilin, modelin, orientimin dhe fushën e lartësisë. Pozicionet individuale përdorin WGS84, modelin, përmasat, orientimin, DEM/absolute; publiko dhe rifresko hartën. Preview përdor dokumentin e veçantë akrolis3d-advanced-preview. Modelet janë ilustruese, jo rindërtime të verifikuara.

GLB/GLTF deri 50 MB, pa URI të jashtme; DRACO, KTX2, Meshopt nuk mbështeten. Muret ndjekin deri 500 segmente; deri 150 pozicione individuale. Modelet renderohen në canvas transparent të sinkronizuar me kamerën, ndaj mbulimi nga pengesat e terrenit nuk garantohet. Lartësitë varen nga rezolucioni DEM.


## Materiali realist i mureve poligonale (PBR)
Në administrim, Biblioteka → modeli i murit → Lloji: Mur procedural. Konturi i Polygon/MultiPolygon ruhet i plotë, me sipërfaqen e sipërme të mbyllur dhe përshtatjen ekzistuese me DEM. Pa teksturë të ngarkuar përdoret automatikisht guri gëlqeror origjinal me Albedo, Normal dhe Roughness; stili i mëparshëm mund të zgjidhet. Shkalla e teksturës rregullon përsëritjen; ngjyra është toni i materialit. Për material tjetër ngarko hartat përkatëse si asete të llojit Texture dhe zgjidhi në model. Harta Normal dhe Roughness duhet t'i përputhen imazhit Albedo. Modelet GLB mbeten për objekte individuale; mos përdor një segment GLB për një mur që duhet të ndjekë poligonin.
