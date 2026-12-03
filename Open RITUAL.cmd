@echo off
cd /d "%~dp0"
if not exist node_modules\expo\bin\cli (
  echo Installing RITUAL. Please keep this window open.
  call npm.cmd ci
  if errorlevel 1 goto failure
)
echo Opening RITUAL. Keep this window open while using the app.
call node scripts\iphone-page.cjs
call node node_modules\expo\bin\cli start --go --web --port 8081
if errorlevel 1 goto failure
exit /b 0
:failure
echo RITUAL could not start. Copy the error above into your Codex chat.
pause
