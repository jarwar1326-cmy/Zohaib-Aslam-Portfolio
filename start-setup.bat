@echo off
cd /d "%~dp0"
echo Starting Portfolio Setup Server at http://localhost:4173/setup.html ...
start "" "http://localhost:4173/setup.html"
python setup-server.py
pause
