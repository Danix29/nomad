@echo off
rem Arranca el dev server usando el Node portable de C:\Claude\.tools\node
set "PATH=C:\Claude\.tools\node;%PATH%"
cd /d "%~dp0"
node node_modules\vite\bin\vite.js
