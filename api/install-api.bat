@echo off
setlocal enabledelayedexpansion

echo ===================================
echo  Installing API Package Dependencies
echo ===================================
echo.
echo  NOTE: This will install dependencies for all 13 APIs.
echo  Estimated time: 3-8 minutes depending on your connection.
echo.

set "ROOT_DIR=%~dp0"
set STEP=0
set TOTAL=13

:: List of grid directories
set "GRIDS=auth assumptions dependencies features milestones out-of-scope project-schedule streams queries-responses resources projects technical-stack questionnaire"

for %%G in (%GRIDS%) do (
    set /a STEP+=1
    echo [!STEP!/%TOTAL%] Installing %%G...
    echo   Directory: %ROOT_DIR%grids\%%G
    cd /d "%ROOT_DIR%grids\%%G"
    call npm install --legacy-peer-deps
    if !errorlevel! neq 0 (
        echo   [ERROR] npm install failed for %%G!
        pause
        exit /b 1
    )
    echo   Done.
    echo.
)

echo ===================================
echo  All API dependencies installed!
echo.
echo  Run start-api.bat to start the servers.
echo ===================================
pause
