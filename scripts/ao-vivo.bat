@echo off
REM Prumo ao vivo: abre o app em modo de desenvolvimento e puxa do GitHub as mudancas a cada 30 s.
REM A tela se atualiza sozinha. Mudancas no banco (migracoes) ou no Rust pedem fechar e abrir de novo.
REM Feche o GitHub Desktop antes de rodar (os dois mexendo na mesma pasta travam o git).
cd /d "%~dp0.."
set RAMO=main
if exist ".git\index.lock" del /f ".git\index.lock"
git lfs install >nul
REM O Cargo.lock muda sozinho ao compilar e travava o pull: volta ao do GitHub antes de puxar
git checkout -- src-tauri/Cargo.lock 2>nul
git fetch origin %RAMO%
REM Se a copia local divergiu (download interrompido etc.), guarda qualquer alteracao local e alinha com o GitHub
git merge-base --is-ancestor HEAD origin/%RAMO% || (git stash push -u -m "ao-vivo: guardado automaticamente" & git checkout -B %RAMO% origin/%RAMO%)
git checkout %RAMO% 2>nul || git checkout -B %RAMO% origin/%RAMO%
git pull --ff-only origin %RAMO%
git lfs pull
call npm install
start "Prumo" cmd /k npm run tauri dev
:loop
timeout /t 30 /nobreak >nul
if exist ".git\index.lock" del /f ".git\index.lock"
git checkout -- src-tauri/Cargo.lock 2>nul
git pull --ff-only -q origin %RAMO%
git lfs pull || (if exist ".git\index.lock" del /f ".git\index.lock" & git lfs pull)
goto loop
