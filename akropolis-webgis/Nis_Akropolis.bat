@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Nuk u gjet Node.js. Instalo Node.js 22 LTS ose me te ri.
 pause
 exit /b 1
)
if not exist node_modules\next\package.json (
 echo Instalimi i paketave...
 call npm ci
 if errorlevel 1 (
  echo Instalimi deshtoi.
  pause
  exit /b 1
 )
)
echo Hap http://localhost:3000 ne shfletues pasi serveri te niset.
call npm run dev
pause
