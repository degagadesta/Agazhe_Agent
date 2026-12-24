@echo off
echo Installing Backend Dependencies...
cd /d "%~dp0"
call npm install @google/generative-ai express cors dotenv nodemon
echo.
echo Installation complete!
echo Now run: npm run dev
pause
