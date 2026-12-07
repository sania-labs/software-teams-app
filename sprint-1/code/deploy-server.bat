@echo off
cd /d "%~dp0"
set FUNCTIONS_DISCOVERY_TIMEOUT=120
call firebase deploy --only functions,firestore:rules
echo.
echo Done. You can close this window.
pause
