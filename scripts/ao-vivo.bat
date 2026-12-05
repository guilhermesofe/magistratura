@echo off
REM Prumo ao vivo: abre o app em modo de desenvolvimento e puxa do GitHub as mudancas a cada 30 s.
REM A tela se atualiza sozinha. Mudancas no banco (migracoes) ou no Rust pedem fechar e abrir de novo.
cd /d "%~dp0.."
set RAMO=ccr-b5a87aa4-n1fyc3-vpz323
git fetch origin %RAMO%
git checkout %RAMO% 2>nul || git checkout -b %RAMO% origin/%RAMO%
git pull --ff-only origin %RAMO%
git lfs install
git lfs pull
call npm install
start "Prumo" cmd /k npm run tauri dev
:loop
timeout /t 30 /nobreak >nul
git pull --ff-only -q origin %RAMO%
git lfs pull
goto loop
