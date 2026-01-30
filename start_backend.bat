@echo off
echo Starting БелкаVPN Backend...

cd backend

echo.
echo Installing dependencies...
pip install -r requirements.txt

echo.
echo Starting API Server...
start cmd /k "python main.py"

timeout /t 2

echo.
echo Starting Telegram Bot...
start cmd /k "python bot.py"

echo.
echo Backend started!
echo API: http://localhost:8000
echo Bot: Running...
echo.
pause
