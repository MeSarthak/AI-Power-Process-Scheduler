@echo off
echo Starting AI Powered Process Scheduler...

REM Kill any existing processes on port 5003
echo Checking for existing processes on port 5003...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5003') do (
    echo Killing process %%a
    taskkill /PID %%a /F >nul 2>&1
)

REM Wait a moment for processes to terminate
timeout /t 2 /nobreak >nul

echo Starting application...
python run.py