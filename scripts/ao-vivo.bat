@echo off
REM Prumo ao vivo: abre o app em modo de desenvolvimento e puxa do GitHub as mudancas a cada 30 s.
REM A tela se atualiza sozinha. Mudancas no banco (migracoes) ou no Rust pedem fechar e abrir de novo.
REM Feche o GitHub Desktop antes de rodar (os dois mexendo na mesma pasta travam o git).
cd /d "%~dp0.."
REM Cria (uma vez) o atalho "Prumo" na Area de Trabalho, com o icone do app, que abre tudo sem prompt
if not exist "%USERPROFILE%\Desktop\Prumo.lnk" powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Prumo.lnk');$s.TargetPath='wscript.exe';$s.Arguments='\"%~dp0Prumo.vbs\"';$s.IconLocation='%CD%\src-tauri\icons\icon.ico';$s.WorkingDirectory='%CD%';$s.Save()"
REM Aberto pelo atalho (oculto): se ja estiver rodando, nao abre de novo
if "%1"=="oculto" tasklist /v /fo csv | findstr /i "Prumo-ao-vivo" >nul && exit /b
title Prumo-ao-vivo
set RAMO=main
if exist ".git\index.lock" del /f ".git\index.lock"
git lfs install >nul
REM O Cargo.lock muda sozinho ao compilar e travava o pull: volta ao do GitHub antes de puxar
git checkout -- src-tauri/Cargo.lock 2>nul
git fetch origin %RAMO%
REM Se a copia local divergiu (download interrompido etc.), guarda qualquer alteracao local e alinha com o GitHub
git merge-base --is-ancestor HEAD origin/%RAMO% || (git stash push -u -m "ao-vivo: guardado automaticamente" & git checkout -B %RAMO% origin/%RAMO%)
git checkout %RAMO% 2>nul || git checkout -B %RAMO% origin/%RAMO%
git pull --ff-only origin %RAMO% || (git stash push -u -m "ao-vivo: guardado automaticamente" & git pull --ff-only origin %RAMO%)
git lfs pull
call npm install >nul 2>&1
if "%1"=="oculto" (start "" /b cmd /c npm run tauri dev) else (start "Prumo" cmd /k npm run tauri dev)
:loop
timeout /t 30 /nobreak >nul
if exist ".git\index.lock" del /f ".git\index.lock"
git checkout -- src-tauri/Cargo.lock 2>nul
git pull --ff-only -q origin %RAMO% || (git stash push -u -q -m "ao-vivo: guardado automaticamente" & git pull --ff-only -q origin %RAMO%)
git lfs pull || (if exist ".git\index.lock" del /f ".git\index.lock" & git lfs pull)
goto loop
