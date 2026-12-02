@echo off
setlocal
cd /d "%~dp0.."
python3 -I -B "%~dp0run.py" check
set "RESULT=%ERRORLEVEL%"
pause
exit /b %RESULT%
