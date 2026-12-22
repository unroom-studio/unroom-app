@echo off
setlocal
cd /d "%~dp0"
title UNROOM - iPhone
echo UNROOM - iPhone / Expo Go
echo Connect your iPhone and PC to the same trusted Wi-Fi.
echo Install Expo Go on the iPhone. Scan the QR with Camera.
where node.exe >nul 2>&1 || goto neednode
where npm.cmd >nul 2>&1 || goto neednode
node -e "const [major,minor]=process.versions.node.split('.').map(Number);process.exit((major===22&&minor>=13)||(major===24&&minor>=3)||major>=26?0:1)"
if errorlevel 1 goto neednode
if exist node_modules\.bin\expo.cmd if exist node_modules\expo-haptics\package.json goto launch
echo Installing dependencies from package-lock.json. Please wait...
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto failed
:launch
set "EXPO_PUBLIC_DEVICE_TEST=1"
set "EXPO_UNSTABLE_BONJOUR=0"
set "EXPO_NO_DOTENV=1"
echo Keep this window open while playing. Ctrl+C to stop.
call node_modules\.bin\expo.cmd start --go --lan --no-dev
if errorlevel 1 goto failed
exit /b 0
:neednode
echo Install Node.js 24 LTS ^(24.3 or newer^) from https://nodejs.org/ and reopen Play-iPhone.cmd.
pause
exit /b 1
:failed
echo UNROOM did not start. Check the messages above.
pause
exit /b 1
