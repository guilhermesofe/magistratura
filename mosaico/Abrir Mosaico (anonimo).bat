@echo off
rem Abre o Mosaico numa janela ANONIMA do Chrome (nao fica no historico).
rem Deixe este arquivo na MESMA pasta do Mosaico.html
set "ARQ=%~dp0Mosaico.html"
if not exist "%ARQ%" set "ARQ=%~dp0index.html"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME%" (
  start "" "%CHROME%" --incognito "file:///%ARQ:\=/%"
) else (
  start "" msedge --inprivate "file:///%ARQ:\=/%"
)
