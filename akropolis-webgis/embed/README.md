# Akrolis 3D – integrim i izoluar në Lezha Turistike

URL: /Akrolis3D. Next.js e hap aplikacionin në një iframe same-origin në të gjithë ekranin, që stilet dhe paketat e portalit të mos ndryshojnë.
- Faqja: next-app/app/Akrolis3D/page.tsx
- API specifike: next-app/app/Akrolis3D/api/layers/[id]/route.ts
- Statiket: next-app/public/akrolis3d-app/
- Kodi i këtij bundle-i gjendet këtu. Përdor varësitë e projektit Akropolis (React, MapLibre, Turf, proj4, lucide-react). Për rindërtim: nga akropolis-webgis ekzekuto `npx esbuild embed/entry.tsx --bundle --minify --format=esm --jsx=automatic --target=es2022 --define:process.env.NODE_ENV=\"production\" --outfile=../next-app/public/akrolis3d-app/app.generated.js` dhe kompresoje JS si `app.bundle.js.gz` (gzip), vendos CSS të gjeneruar si app.css. Ruaj loader-in app.js. 
- Arkivat DEM/reliev përmbajnë të njëjtat të dhëna të përdorura në projektin e pavarur; index.json hartëzon secilin tile në arkivin përkatës. Shfletuesi i dekompreson sipas nevojës. Nuk ka varësi të reja në package.json të portalit.
- Kërkon browser modern me DecompressionStream, WebGL dhe JavaScript modules.
