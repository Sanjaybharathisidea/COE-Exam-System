@echo off
REM Batch script to start both frontend and backend servers
REM Run this script from the project root: start-dev.bat

echo.
echo 🚀 Starting COE Exam System...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Start Backend in a new window
echo 📦 Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && npm start"

REM Wait a bit for backend to start
timeout /t 2 /nobreak >nul

REM Start Frontend in a new window
echo 🎨 Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ✅ Both servers are starting in separate windows!
echo 📝 Backend: http://localhost:5000
echo 📝 Frontend: http://localhost:5173
echo.
echo Press any key to exit this window (servers will continue running)...
pause >nul

