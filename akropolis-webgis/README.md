# Akropolis — GIS i Trashëgimisë

Versioni 2.0 — Aplikacion i pavarur Web GIS 2D/3D për dokumentimin e strukturave arkeologjike. Next.js, TypeScript, MapLibre GL JS, Turf.js dhe proj4. Nuk kërkon databazë, token apo variabla mjedisi.

## Instalimi në kompjuter
Kërkohet Node.js 22 LTS ose më i ri.
```bash
npm ci
npm run dev
```
Hap http://localhost:3000.

## Kontrolli dhe build-i
```bash
npm test
npm run typecheck
npm run build
npm start
```

## GitHub dhe Vercel
Krijo një repository të ri (rekomandohet privat për materialet kërkimore).
```bash
git init -b main
git add .
git commit -m "Krijo platformën Akropolis Web GIS"
git remote add origin https://github.com/EMRI-I-LLOGARISE/akropolis-webgis.git
git push -u origin main
```
Në Vercel: Add New → Project → Import Git Repository → zgjidh repository. Framework Next.js, root directory e projektit, install/build standarde. Për publikim privat, konfiguro kufizimet e aksesit në hosting. Projekti nuk është publikuar automatikisht.

## Burimet e të dhënave (30.12.2026)
Të 8 API-të u lexuan me HTTP 200. Kopjet JSON origjinale ruhen në public/data. Aplikacioni kërkon të dhënat live nëpërmjet endpoint-it të vet /api/layers/[id] (listë e kufizuar e ID-ve); në rast gabimi ose formati të pavlefshëm kalon te kopja rezervë dhe e raporton në ndërfaqe. Nuk shkruan në API.

| Shtresa | ID | Gjeometria | Obj. |
| --- | --- | --- | ---: |
| Muri Kryesor, poligone | 380ecb396594cd4557cc | Polygon | 5 |
| Muri | 888125dd745426921fbd | Polygon | 9 |
| Protecisima e Mundshme | 45b6cb3a9c3d6c5e9237 | Polygon | 1 |
| Zona e Akropolit | 6275eda7e515c380f30b | Polygon | 1 |
| Kulla Bastion | c1cbf46e42c940d007e1 | Point | 1 |
| Muri i Supozuar Akrolis | 3d314eebe76d840e9de1 | LineString | 8 |
| Muri Akrolis – LiDAR | 1ed63275ed27a150b04d | LineString | 18 |
| Muri Kryesor, vija | 975c547e1b91cff84076 | LineString | 8 |

51 objekte. Nuk është deklaruar CRS; gjeometritë kanë koordinata longitudë/latitudë në përputhje me GeoJSON WGS 84. Kufijtë: 19.6609396349–19.6626468049 E / 41.7767209381–41.7806069043 N. Atributet origjinale X/Y/Z nuk interpretohen si koordinatat e gjeometrive; sistemi dhe njësitë e tyre nuk janë dokumentuar në burim. Matjet Turf janë gjeodezike dhe nuk zëvendësojnë matjet topografike. Kontrolli strukturor nuk garanton vlefshmëri topologjike të çdo poligoni.

## Funksionet
- Harta satelitore (Esri), OSM, OpenTopoMap ose pa hartë bazë. Shërbimet e hartave bazë varen nga interneti, licencat dhe politikat e ofruesve; verifiko kushtet para përdorimit në prodhim.
- Shtresat me simbolizim sipas gjeometrisë, filtrim i dukshmërisë, transparencë dhe fokus.
- Klik mbi objekt ose rresht tabele për të parë atributet dhe matjet. Kur objektet mbivendosen, identifikohet objekti i parë i dukshëm; përdor tabelën ose fshih shtresat për të zgjedhur të tjerët.
- Matje distancash dhe sipërfaqesh: zgjidh mjetin, kliko pikat, përfundo ose pastro.
- Eksport GeoJSON për objektin, shtresën ose shtresat aktive.
- Koordinata WGS84 / UTM 34N me proj4; klik mbi etiketën e CRS për të ndërruar njësitë.
- UI responsive në shqip.
- Nuk përfshin editim të API-ve, autentikim apo databazë.


## Skena 3D
- Hapet fillimisht me relievin DEM lokal në 2D për të shmangur ngarkesën e GPU. Shtyp 3D për kamerën e pjerrët dhe terrenin tredimensional.
- Kontrollo këndin e kamerës, rrotullimin dhe ekzagjerimin vertikal. Zgjedhja "Satelitore" vijon të përdorë Esri online.
- Modeli i terrenit është real, i marrë nga **Mapzen Terrain Tiles** në AWS më 30.12.2026. 55 tile Terrarium (z10–15) për një zonë rreth akropolit janë përfshirë lokalisht në public/terrain. Rasteri i relievit të ngjyrosur është produkt analitik i derivuar nga këto tile DEM; nuk është imazheri satelitore. Nuk është një DTM i LiDAR-it të projektit dhe rezolucioni i rasterit të tile-it nuk nënkupton rezolucionin origjinal të DEM-it.
- DEM kufizohet në zonën e përfshirë; në pamjen 3D kamera kufizohet në zonën DEM. Në 2D mund të shfletosh lirshëm.
- Muret poligonale ekstrudohen me 4 m si vlerë fillestare ilustruese; kulla me 6 m dhe rreze 3 m, gjithashtu të supozuara. Këto nuk janë matje arkeologjike. Ndrysho lartësitë ose çaktivizo volumet. Vijat dhe pikët origjinale ruhen pa ndryshim.
- Për profil lartësor: zgjidh Distancë, vizato linjën dhe shtyp Përfundo. Profili dekodon tile-in Terrarium në z15, me kampionim të pikës më të afërt; distancat horizontale të kampionimit rreth 25 m (maksimum 80 pika). Nuk aplikohet ekzagjerimi vizual në profil.
- Burimi DEM: https://registry.opendata.aws/terrain-tiles/ . Attribution: Mapzen; Europe terrain data produced using Copernicus data and information funded by the European Union – EU-DEM layers; global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- Është përfshirë edhe mënyra pa hartë bazë; rasterët satelitorë nuk ruhen lokalisht.

## Windows
Ekstrakto ZIP-in në një dosje të re dhe hap `Nis_Akropolis.bat` (duhet Node.js). Skripti hyn vetë në dosjen e projektit, instalon paketat në mungesë të tyre, pastaj nis serverin. Hap http://localhost:3000. Mos e mbyll terminalin ndërkohë.

## Vendosja brenda repository-t Lezha Turistike
Ky projekt është i pavarur në dosjen `akropolis-webgis/`. Në Vercel, zgjidh këtë dosje si Root Directory për një projekt të dytë; projekti `next-app/` mbetet i pandryshuar. Tile-t origjinale janë paketuar në `terrain-assets/*.json.gz`; skripti i ndërtimit i rikthen automatikisht me kontroll SHA-256. Pa konfigurim të veçantë të routing/domain nuk krijohet automatikisht URL /akropolis në faqen kryesore.
