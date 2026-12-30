# Rezultatet e testimit – 30.12.2026

- 8/8 API origjinale: HTTP 200.
- 8/8 endpoint-e të aplikacionit: HTTP 200 gjatë testit të serverit Next.js.
- 51 objekte: strukturë GeoJSON, tip gjeometrie, interval koordinativ, unaza poligonale të mbyllura, sipërfaqe/gjatësi pozitive: OK.
- TypeScript: OK.
- Next.js production build: OK.
- Chromium headless me WebGL: ngarkimi i 8 shtresave dhe 51 objekteve, tabela dhe identifikimi nga tabela, matja e distancës dhe sipërfaqes, dukshmëria e shtresave, shkarkimi GeoJSON dhe ndërrimi i CRS: OK.
- Ndërfaqja në 1440×900 dhe 390×844: pa tejkalim horizontal.
- URL satelitore Esri: një tile u kontrollua me HTTP 200, JPEG 256×256. Vizualizimi i plotë i hartave bazë nga shërbimet e jashtme nuk u konfirmua në mjedisin headless; shtresat vektoriale funksionuan pa to.
- Nuk u bë verifikim i saktësisë së pozicionit kundrejt kontrollit tokësor, i CRS të fushave X/Y/Z ose i vlefshmërisë topologjike të plotë.

## Versioni 2.0 – 3D (30.12.2026)
- DEM lokal: 55 tile origjinale Terrarium; 55 tile të derivuara për relievin analitik. Testi kontrolloi numrin, formatin PNG dhe dimensionet 256×256.
- Shembull DEM (19.6616 E, 41.7787 N): 381.07 m nga pikseli z15. Nuk është matje e pavarur e saktësisë.
- 51 objekte të vërteta, pa ndryshime në burimet GeoJSON.
- TypeScript dhe Next.js production build: OK.
- Testi headless: 8/8 API aktive, relievi lokal HTTP 200, matja 98.32 m dhe profili DEM 367–374 m; kalimi 2D → 3D → 2D, tile DEM HTTP 200 dhe pa gabime JavaScript gjatë testit.
- Parametrat 3D/ekzagjerimi dhe aktivizimi i volumeve u ushtruan. Renderimi 3D në shfletuesin software-GPU ishte i ngadaltë dhe nuk u verifikua me screenshot të plotë. Hapja fillestare është 2D; për 3D rekomandohet WebGL me GPU hardware.
- Modelet e mureve/kullës janë ilustruese dhe të ndara nga materialet origjinale. Nuk është rindërtim i certifikuar nga LiDAR.
