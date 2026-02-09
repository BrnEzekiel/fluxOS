@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo      FluxOS Automation ^& Startup
echo ==========================================

:: Ensure we are in the script's directory
cd /d "%~dp0"

:: 1. Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH.
    echo Please install Node.js to continue.
    pause
    exit /b
)

:: 2. Check for Dependencies (and specifically Next.js)
if not exist "node_modules\.bin\next.cmd" (
    echo Dependencies ^(or Next.js^) appear to be missing. Installing...
    call npm install
    if !errorlevel! neq 0 (
        echo Error: npm install failed.
        pause
        exit /b
    )
) else (
    echo Dependencies found.
)

:: 3. Start Next.js Development Server (Backend + Frontend)
:: Next.js handles both API (backend) and Pages (frontend) in one server with hot-reloading.
echo Starting Next.js Dev Server...
start "FluxOS Server" cmd /k "npm run dev"

:: 4. Open Browser (wait a bit for server to start)
echo Waiting for server to initialize...
:: Wait 5 seconds to give Next.js a head start
timeout /t 5 /nobreak >nul
echo Opening http://localhost:3000 ...
start http://localhost:3000

echo.
echo ==========================================
echo   Development environment is running!
echo   - Frontend & Backend: http://localhost:3000
::   - Hot Reloading: ENABLED
echo ==========================================
echo.
pause