@echo off
cd /d "%~dp0"
start "" http://localhost:3165
python -m http.server 3165 --bind 127.0.0.1 -d out
