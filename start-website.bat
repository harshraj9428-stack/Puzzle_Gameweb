@echo off
setlocal
cd /d "%~dp0"

set "PORT=8080"

echo ==================================================
echo   ArrowDrift Website Local Launcher
echo ==================================================
echo.

where python >nul 2>nul
if %errorlevel%==0 (
    set "PY_CMD=python"
    goto :run_server
)

where py >nul 2>nul
if %errorlevel%==0 (
    set "PY_CMD=py"
    goto :run_server
)

echo Python not found. Opening index.html directly in your browser...
start "" "%~dp0index.html"
goto :eof

:run_server
start "" "http://localhost:%PORT%/index.html"
%PY_CMD% -c "import http.server, socket; h=http.server.SimpleHTTPRequestHandler; h.extensions_map.update({'.apk':'application/vnd.android.package-archive'}); ip='localhost'; s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); exec('try:\n s.connect((\"8.8.8.8\",80)); ip=s.getsockname()[0]\nexcept: pass\nfinally: s.close()'); print(f'PC Browser : http://localhost:%PORT%/index.html\nSmartphone : http://{ip}:%PORT%/index.html (same Wi-Fi)\nPress Ctrl+C to stop.'); H=type('ApkHandler',(h,),{'end_headers':lambda self: (self.send_header('Content-Disposition','attachment; filename=\"app-release.apk\"') if self.path.split('?')[0].endswith('.apk') else None, h.end_headers(self))}); http.server.ThreadingHTTPServer(('0.0.0.0',%PORT%), H).serve_forever()"
endlocal
