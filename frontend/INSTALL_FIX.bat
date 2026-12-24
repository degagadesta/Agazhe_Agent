@echo off
echo Installing required dependencies...
call npm install -D tailwindcss postcss autoprefixer
call npm install
echo Done! Now run: npm run dev
pause
