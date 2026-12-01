@echo off
setlocal
cd /d "%~dp0"

set "PORT=8080"
set "URL=http://localhost:%PORT%/index.html"

echo ==================================================
echo   ArrowDrift Website Local Launcher
echo ==================================================
echo.

where python >nul 2>nul
if %errorlevel%==0 (
    echo Starting local web server at %URL%
    echo Press Ctrl+C in this window to stop the server.
    echo.
    start "" "%URL%"
    python -m http.server %PORT% --bind 127.0.0.1
    goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
    echo Starting local web server at %URL%
    echo Press Ctrl+C in this window to stop the server.
    echo.
    start "" "%URL%"
    py -m http.server %PORT% --bind 127.0.0.1
    goto :eof
)

echo Python not found. Opening index.html directly in your browser...
start "" "%~dp0index.html"
endlocal
