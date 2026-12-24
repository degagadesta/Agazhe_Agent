@echo off
echo ===================================
echo Agazhe Agent - Demo
echo DevFest Addis 2026
echo ===================================
echo.

cd frontend

echo Checking if dependencies are installed...
if not exist "node_modules" (
    echo Installing dependencies... This may take a few minutes.
    call npm install
    echo.
    echo Installation complete!
    echo.
) else (
    echo Dependencies already installed!
    echo.
)

echo Starting the demo...
echo.
echo The app will open at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo ===================================
echo.

call npm run dev

pause
