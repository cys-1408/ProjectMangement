@echo off
setlocal enabledelayedexpansion

echo ===================================
echo  Starting ALL API Servers
echo ===================================
echo.

:: Check if MongoDB is running
netstat -ano 2>nul | findstr ":27017 " >nul
if errorlevel 1 (
    echo  [ERROR] MongoDB is not running on port 27017!
    echo  Please start MongoDB first, then run this script again.
    echo.
    pause
    exit /b 1
)
echo  MongoDB is running. Good!
echo.
echo  Opening each API in a separate window...
echo.

set "ROOT_DIR=%~dp0"

:: Start each API server in its own cmd window
start "Auth API [5008]" /D "%ROOT_DIR%grids\auth" cmd /c "node server.js ^& pause"
start "Assumptions API [5004]" /D "%ROOT_DIR%grids\assumptions" cmd /c "node server.js ^& pause"
start "Dependencies API [5005]" /D "%ROOT_DIR%grids\dependencies" cmd /c "node server.js ^& pause"
start "Features API [5006]" /D "%ROOT_DIR%grids\features" cmd /c "node server.js ^& pause"
start "Milestones API [5009]" /D "%ROOT_DIR%grids\milestones" cmd /c "node server.js ^& pause"
start "Out of Scope API [5012]" /D "%ROOT_DIR%grids\out-of-scope" cmd /c "node server.js ^& pause"
start "Project Schedule API [5011]" /D "%ROOT_DIR%grids\project-schedule" cmd /c "node server.js ^& pause"
start "Streams API [5007]" /D "%ROOT_DIR%grids\streams" cmd /c "node server.js ^& pause"
start "Queries ^& Responses API [5002]" /D "%ROOT_DIR%grids\queries-responses" cmd /c "node server.js ^& pause"
start "Resources API [5003]" /D "%ROOT_DIR%grids\resources" cmd /c "node server.js ^& pause"
start "Projects API [5001]" /D "%ROOT_DIR%grids\projects" cmd /c "node server.js ^& pause"
start "Technical Stack API [5000]" /D "%ROOT_DIR%grids\technical-stack" cmd /c "node server.js ^& pause"
start "Questionnaire API [3001]" /D "%ROOT_DIR%grids\questionnaire" cmd /c "node server.js ^& pause"

echo  All servers starting up!
echo.
echo  API Endpoints:
echo    Auth:              http://localhost:5008/api/health
echo    Assumptions:       http://localhost:5004/api/health
echo    Dependencies:      http://localhost:5005/api/health
echo    Features:          http://localhost:5006/api/health
echo    Milestones:        http://localhost:5009/api/health
echo    Out of Scope:      http://localhost:5012/api/health
echo    Project Schedule:  http://localhost:5011/api/health
echo    Streams:           http://localhost:5007/api/health
echo    Queries ^& Resp:   http://localhost:5002/api/health
echo    Resources:         http://localhost:5003/api/health
echo    Projects:          http://localhost:5001/api/health
echo    Technical Stack:   http://localhost:5000/api/health
echo    Questionnaire:     http://localhost:3001/api/health
echo.
echo ===================================
pause
