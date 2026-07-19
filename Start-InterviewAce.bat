@echo off
title InterviewAce AI Launcher
cd /d "%~dp0"

echo ============================================
echo   Starting InterviewAce AI...
echo ============================================
echo.

REM --- Start backend in its own window ---
start "InterviewAce Backend" cmd /k "cd backend && ..\.venv\Scripts\activate && uvicorn app.main:app --port 8000"

REM --- Give the backend a few seconds to boot ---
timeout /t 5 /nobreak >nul

REM --- Start frontend in its own window ---
start "InterviewAce Frontend" cmd /k "cd frontend && npm run dev"

REM --- Give the frontend a few seconds to boot ---
timeout /t 6 /nobreak >nul

REM --- Open the app in the default browser ---
start http://localhost:5173

echo.
echo InterviewAce AI is starting in two new windows.
echo This window can stay open or be closed - it only launched things.
echo To STOP the app, close the two "InterviewAce Backend" / "InterviewAce Frontend" windows.
echo.
pause
