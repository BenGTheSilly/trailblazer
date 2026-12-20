@echo off
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo ==========================================
echo   TrailBlazer - PA Climbing ^& Mass Finder
echo ==========================================
echo.

:: Check if port 8765 is already listening
netstat -ano -p TCP | findstr ":8765" | findstr "LISTENING" >nul 2>&1
if %errorlevel%==0 (
    echo [OK] TrailBlazer server is already running on port 8765.
) else (
    echo [..] Starting TrailBlazer server on port 8765...
    start "TrailBlazer Server" /min python -m http.server 8765 --bind 0.0.0.0
    timeout /t 1 /nobreak >nul
    echo [OK] Server started.
)

:: Detect local Wi-Fi IPv4 address for iPhone / Android on the same network
set "WIFI_IP="
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -match 'Wi-Fi|Wireless|WLAN' -and $_.IPAddress -notlike '169.254.*' -and $_.IPAddress -ne '127.0.0.1' } | Select-Object -First 1 -ExpandProperty IPAddress)"`) do set "WIFI_IP=%%i"

if not defined WIFI_IP (
    for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -ne $null } | Select-Object -First 1).IPv4Address.IPAddress"`) do set "WIFI_IP=%%i"
)

echo.
echo Open on this PC:
echo   http://localhost:8765
echo.
if defined WIFI_IP (
    echo Open on iPhone / Android (same Wi-Fi^):
    echo   http://%WIFI_IP%:8765
) else (
    echo Open on iPhone / Android (same Wi-Fi^):
    echo   Could not auto-detect Wi-Fi IPv4. Run 'ipconfig' and use http://^<IPv4^>:8765
)
echo.

:: Launch default browser
start "" "http://localhost:8765"

echo Press any key to close this launcher window (the server keeps running in the minimized window).
pause >nul
