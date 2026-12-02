@echo off
setlocal
cd /d "%~dp0.."
python3 -I -B "%~dp0run.py" start
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
exit /b %RESULT%
