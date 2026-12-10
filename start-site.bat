@echo off
setlocal
title Manna website
cd /d "%~dp0"

echo.
echo   Manna Rubber - website
echo   ----------------------
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set NODEMAJOR=%%v
if %NODEMAJOR% LSS 20 (
  echo Node.js 20.9 or newer is needed. You have:
  node -v
  echo Install the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)

if not exist "server\node_modules" (
  echo Installing API packages, first run only...
  call npm install --prefix server
  if errorlevel 1 goto :fail
)
if not exist "client\node_modules\three" (
  echo Installing website packages. This takes a minute or two the first time...
  call npm install --prefix client
  if errorlevel 1 goto :fail
)

echo Building the website in smooth production mode, about a minute... your browser opens at http://localhost:3000 when ready.
echo Keep this window open. Close it, or press Ctrl+C, to stop.
echo.
node scripts\dev-all.mjs --prod
goto :eof

:fail
echo.
echo Install failed. Copy the messages above and send them over.
pause
exit /b 1
