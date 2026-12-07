@echo off
REM Instala o Prumo de verdade no PC (atalho no Menu Iniciar), compilando aqui mesmo.
REM Leva uns 10-20 min na primeira vez. Os seus dados (verlex.db) continuam os mesmos.
cd /d "%~dp0.."
set RAMO=ccr-b5a87aa4-n1fyc3-vpz323
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im verlex.exe >nul 2>&1
taskkill /f /im prumo.exe >nul 2>&1
git fetch origin %RAMO%
git checkout %RAMO%
git pull --ff-only origin %RAMO%
call npm install || goto erro
call npm run tauri build || goto erro
for %%f in ("src-tauri\target\release\bundle\nsis\*.exe") do (
  echo Instalando %%~nxf ...
  "%%f" /S
  echo Pronto! Abra o Prumo pelo Menu Iniciar.
  pause
  exit /b 0
)
:erro
echo Algo deu errado. Tire um print desta tela e mande para o Claude.
pause
