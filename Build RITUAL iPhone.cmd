@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22.13 or newer, then reopen this helper.
  goto failure
)
if not exist node_modules\expo\bin\cli (
  echo Installing the app dependencies. Keep this window open.
  call npm.cmd ci
  if errorlevel 1 goto failure
)
call node scripts\ios-ready.mjs
if errorlevel 1 goto failure
call npm.cmd run typecheck
if errorlevel 1 goto failure
call npm.cmd run lint
if errorlevel 1 goto failure
echo Your Apple Developer membership must be active before continuing.
echo This creates a private iPhone build, not an App Store submission.
pause
call npx.cmd eas-cli@latest whoami
if not errorlevel 1 goto connected
echo Sign in to Expo in this terminal when prompted. Keep passwords out of chat.
call npx.cmd eas-cli@latest login
if errorlevel 1 goto failure
:connected
call npx.cmd eas-cli@latest project:info
if errorlevel 1 goto failure
echo Register the iPhone you want to install RITUAL on.
call npx.cmd eas-cli@latest device:create
if errorlevel 1 goto failure
call npx.cmd eas-cli@latest build --platform ios --profile preview
if errorlevel 1 goto failure
pause
exit /b 0
:failure
echo Build setup stopped. Save the error message and return to Codex. Do not share passwords or codes.
pause
exit /b 1
